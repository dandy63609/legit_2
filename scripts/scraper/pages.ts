import { load } from "cheerio";
import robotsParser from "robots-parser";
import { publicUrl } from "../../supabase/functions/_shared/listing";
import { EXCLUDED_DOMAINS } from "./config";

const USER_AGENT = "LegitOpportunityBot/1.0";
const MAX_BYTES = 2_000_000;
const MAX_TEXT = 6_000;
const TIMEOUT_MS = 15_000;
const HOSTS_AT_ONCE = 8;
const SAME_HOST_DELAY_MS = 1_000;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const isExcluded = ({ hostname }: URL) =>
  EXCLUDED_DOMAINS.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`));

/** Follows redirects by hand so every hop is checked to be a public address the site allows. */
async function get(address: string, allowed: (url: URL) => Promise<boolean>): Promise<Response | null> {
  let url = publicUrl(address);
  for (let hop = 0; url && hop < 5; hop += 1) {
    if (!(await allowed(url))) return null;
    const res: Response = await fetch(url, {
      headers: { "User-Agent": USER_AGENT, Accept: "text/html,application/xhtml+xml" },
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const next = res.status >= 300 && res.status < 400 && res.headers.get("location");
    if (!next) return res;
    await res.body?.cancel();
    url = URL.canParse(next, url) ? publicUrl(new URL(next, url).href) : null;
  }
  return null;
}

async function readLimited(res: Response): Promise<string> {
  if (!res.body) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  // Node can loop over a response body; the browser types in tsconfig don't know that
  for await (const chunk of res.body as unknown as AsyncIterable<Uint8Array>) {
    chunks.push(chunk);
    size += chunk.length;
    if (size >= MAX_BYTES) break;
  }
  return Buffer.concat(chunks).toString("utf8");
}

const robots = new Map<string, Promise<(url: string) => boolean>>();

/** Follows robots.txt. A missing file allows everything; a server that can't answer allows nothing. */
async function robotsAllow(url: URL): Promise<boolean> {
  if (isExcluded(url)) return false;
  let rules = robots.get(url.origin);
  if (!rules) {
    rules = (async () => {
      const address = `${url.origin}/robots.txt`;
      try {
        const res = await get(address, async () => true);
        if (!res || res.status >= 500) return () => false;
        if (!res.ok) return () => true;
        const parsed = robotsParser(address, await readLimited(res));
        return (page: string) => parsed.isAllowed(page, USER_AGENT) !== false;
      } catch {
        return () => false;
      }
    })();
    robots.set(url.origin, rules);
  }
  return (await rules)(url.href);
}

/** Turns a page into plain text, keeping link addresses so the AI can find the registration link. */
export function htmlToText(html: string, base: string): string {
  const $ = load(html);
  const title = $("title").first().text();
  $("script, style, noscript, template, svg, iframe, nav, footer, form select").remove();
  $("a[href]").each((_, el) => {
    const href = $(el).attr("href")!;
    const url = URL.canParse(href, base) ? publicUrl(new URL(href, base).href) : null;
    if (url) $(el).append(` [${url.href}] `);
  });
  $("br, p, div, li, tr, h1, h2, h3, h4, h5, h6, section, article").append("\n");
  $("td, th").append(" ");
  const main = $("article, main, [role=main]").first();
  const body = main.text().trim().length > 400 ? main : $("body");
  return `${title}\n${body.text()}`
    .replace(/[^\S\n]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .trim()
    .slice(0, MAX_TEXT);
}

async function readPage(address: string): Promise<string | null> {
  const res = await get(address, robotsAllow);
  if (!res?.ok || !/html/i.test(res.headers.get("content-type") ?? "")) {
    await res?.body?.cancel();
    return null;
  }
  const content = htmlToText(await readLimited(res), address);
  return content.length > 200 ? content : null;
}

/** Runs one task per address: several sites at once, but never two requests to one site together. */
async function perHost<T>(addresses: string[], task: (address: string) => Promise<T>): Promise<Map<string, T>> {
  const queues = new Map<string, string[]>();
  for (const address of new Set(addresses)) {
    const host = publicUrl(address)?.host;
    if (host) queues.set(host, [...(queues.get(host) ?? []), address]);
  }
  const results = new Map<string, T>();
  const hosts = [...queues.values()];
  await Promise.all(
    Array.from({ length: HOSTS_AT_ONCE }, async () => {
      for (let queue = hosts.shift(); queue; queue = hosts.shift()) {
        for (const [i, address] of queue.entries()) {
          if (i) await sleep(SAME_HOST_DELAY_MS);
          results.set(address, await task(address));
        }
      }
    })
  );
  return results;
}

/** Text of each page, or null when it could not or may not be read. */
export const readPages = (addresses: string[]) =>
  perHost(addresses, (address) => readPage(address).catch(() => null));

/** Whether each link opens. Social media is never contacted, and sites that only refuse robots count as working. */
export const checkLinks = (addresses: string[]) =>
  perHost(addresses, async (address) => {
    let skipped = false;
    try {
      const res = await get(address, async (url) => !(skipped = isExcluded(url)));
      await res?.body?.cancel();
      return skipped || (res !== null && (res.ok || [401, 403, 405, 429].includes(res.status)));
    } catch {
      return false;
    }
  });
