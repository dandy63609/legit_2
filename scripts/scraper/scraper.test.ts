import assert from "node:assert/strict";
import { CAREER_TREES } from "../../src/data/trees";
import {
  findDuplicate,
  fingerprint,
  isRepeat,
  isRealDate,
  jakartaDate,
  type KnownListing,
  parseCandidate,
  publicUrl,
  TREE_IDS,
  urlKey,
} from "../../supabase/functions/_shared/listing";
import {
  AI_CALLS_PER_RUN,
  HASHTAGS,
  HASHTAGS_PER_RUN,
  ITEMS_PER_AI_CALL,
  PAGES_PER_RUN,
  SEARCHES,
  SEARCHES_PER_RUN,
} from "./config";
import { quoteSupports, toCandidate, type ReadLead } from "./extract";
import { htmlToText } from "./pages";
import { pickForTurn, searchYear } from "./sources";

const TODAY = "2026-12-30";

// The shared list must match the website's professions
assert.deepEqual([...TREE_IDS].sort(), CAREER_TREES.map((t) => t.id).sort());

// Stays inside the free plans with a run a day
assert.ok(SEARCHES_PER_RUN * 31 <= 1000, "Tavily gives 1,000 searches a month");
assert.ok(AI_CALLS_PER_RUN * ITEMS_PER_AI_CALL >= PAGES_PER_RUN, "Every page read should reach the AI");

// Every search and hashtag gets its turn
const turns = [7, 8, 9];
assert.equal(new Set(turns.flatMap((t) => pickForTurn(SEARCHES, SEARCHES_PER_RUN, t))).size, SEARCHES.length);
assert.equal(new Set(turns.flatMap((t) => pickForTurn(HASHTAGS, HASHTAGS_PER_RUN, t))).size, HASHTAGS.length);
assert.equal(searchYear(new Date("2026-12-30T00:00:00Z")), 2027);
assert.equal(searchYear(new Date("2027-03-01T00:00:00Z")), 2027);

// Dates
assert.equal(jakartaDate(new Date("2026-12-30T18:00:00Z")), "2026-12-31");
assert.ok(isRealDate("2028-02-29"));
assert.ok(!isRealDate("2027-02-29"));
assert.ok(!isRealDate("2027-13-01"));

// Only public web addresses
for (const bad of [
  "http://localhost/x", "http://127.0.0.1/", "http://169.254.169.254/latest", "http://[::1]/", "http://2130706433/",
  "http://0x7f.0.0.1/", "ftp://a.com/", "javascript:alert(1)", "http://user:pw@a.com/", "http://db.internal/", "x", 5,
]) {
  assert.equal(publicUrl(bad), null, `${bad} should be refused`);
}
assert.ok(publicUrl("https://fh.ui.ac.id/lomba"));

// One page, one key
assert.equal(urlKey("https://www.fh.ac.id/lomba/?utm_source=ig&b=2&a=1#daftar"), "fh.ac.id/lomba?a=1&b=2");
assert.equal(urlKey("http://fh.ac.id/lomba?a=1&b=2"), "fh.ac.id/lomba?a=1&b=2");

// Repeats
assert.equal(fingerprint("Lomba Debat: Hukum 2027!", "2027-01-20"), fingerprint("lomba debat hukum 2027", "2027-01-20"));
const listing = (title: string, deadline: string | null, more: Partial<KnownListing> = {}): KnownListing => ({
  title, titleEn: title, organizer: "", deadline, link: null, ...more,
});
const known = [listing("Lomba Debat Hukum Nasional Piala Rektor 2027", "2027-01-20")];
assert.ok(findDuplicate(listing("Debat Hukum Nasional Piala Rektor", "2027-01-20"), known));
assert.ok(!findDuplicate(listing("Lomba Esai Hukum Nasional 2027", "2027-02-20"), known));

// Taken from the first real run: one contest from two sites, with differently worded titles
const stanford = listing("Lomba Esai Hukum dan Kebijakan Stanford Law & Policy Review 2026-2027", "2027-01-04", {
  titleEn: "Stanford Law & Policy Review Law and Policy Essay Competition 2026-2027",
  organizer: "Stanford Law & Policy Review",
  link: "https://planbe.id/kegiatan/stanford/",
});
const stanfordAgain = listing("Stanford Law & Policy Review Undergraduate Essay Contest 2026-27", "2027-01-04", {
  organizer: "Stanford Law & Policy Review (Stanford Law School)",
  link: "https://law.stanford.edu/contest/",
});
assert.ok(findDuplicate(stanfordAgain, [stanford]));
assert.ok(!isRepeat(stanfordAgain, [stanford]), "Another link is only a warning");
assert.ok(isRepeat({ ...stanford, title: "Lomba Esai Stanford Law & Policy Review", link: "https://www.planbe.id/kegiatan/stanford" }, [stanford]));
assert.ok(!isRepeat({ ...stanford, deadline: "2028-01-04" }, [stanford]), "Next year's contest is new");
// Two events announced on one page share its link
const shared = { link: "https://fh.contoh.ac.id/agenda" };
assert.ok(!isRepeat(listing("Webinar Hukum Pajak", "2027-01-20", shared), [listing("Lomba Debat Konstitusi", "2027-01-20", shared)]));

// Deadline quotes
const source = "Pendaftaran: 1 Desember 2026 s.d. 20 Januari 2027\nTechnical meeting 25/01/2027";
assert.ok(quoteSupports("2027-01-20", "s.d.  20 Januari 2027", source));
assert.ok(quoteSupports("2027-01-25", "Technical meeting 25/01/2027", source));
assert.ok(!quoteSupports("2027-01-21", "s.d. 20 Januari 2027", source), "wrong day");
assert.ok(!quoteSupports("2027-02-20", "s.d. 20 Januari 2027", source), "wrong month");
assert.ok(!quoteSupports("2027-01-20", "ditutup 20 Januari 2027", source), "words not on the page");

// What the AI says is checked against the source
const lead: ReadLead = {
  source: "website",
  url: "https://fh.contoh.ac.id/lomba",
  key: "fh.contoh.ac.id/lomba",
  handle: "fh.contoh.ac.id",
  text: `${source}\nDaftar: bit.ly/DebatFH, info [https://fh.contoh.ac.id/kontak]`,
};
const reply = {
  source: 1,
  title_id: "Lomba Debat Hukum 2027",
  title_en: "2027 Law Debate",
  summary_id: "Debat antar fakultas hukum.",
  summary_en: "A debate between law faculties.",
  organizer: "FH Contoh",
  category: "competition",
  deadline: "2027-01-20",
  deadline_quote: "20 Januari 2027",
  registration_url: "https://bit.ly/DebatFH",
  professions: ["jati", "ulin", "pilot"],
  deadline_kind: "registration",
  country: "Indonesia",
  open_to: "indonesia",
  field: "law",
  personal_payment: false,
};
const good = toCandidate(reply, [lead], TODAY);
assert.ok(good);
assert.equal(good.registrationUrl, "https://bit.ly/DebatFH");
assert.deepEqual(good.treeIds, ["jati", "ulin"]);
assert.deepEqual(good.flags, []);
assert.equal(
  toCandidate({ ...reply, registration_url: "https://phishing.example/form" }, [lead], TODAY)?.registrationUrl,
  lead.url,
  "An invented link falls back to the source page"
);
assert.deepEqual(toCandidate({ ...reply, deadline: "2027-01-19" }, [lead], TODAY)?.flags, ["deadline_unverified"]);
assert.deepEqual(toCandidate({ ...reply, deadline: "" }, [lead], TODAY)?.flags, ["no_deadline"]);
assert.deepEqual(toCandidate({ ...reply, personal_payment: true }, [lead], TODAY)?.flags, ["personal_payment"]);
assert.deepEqual(toCandidate({ ...reply, deadline_kind: "event" }, [lead], TODAY)?.flags, ["event_date"]);
assert.deepEqual(toCandidate({ ...reply, deadline: "", deadline_kind: "event" }, [lead], TODAY)?.flags, ["no_deadline"]);
for (const unsuitable of [
  { country: "India", open_to: "other_country" },
  { country: "India", open_to: "indonesia" },
  { open_to: "own_students" },
  { field: "other" },
]) {
  assert.equal(toCandidate({ ...reply, ...unsuitable }, [lead], TODAY), null, JSON.stringify(unsuitable));
}
assert.ok(toCandidate({ ...reply, country: "United States", open_to: "any_country" }, [lead], TODAY));
assert.equal(toCandidate({ ...reply, deadline: "2026-12-29" }, [lead], TODAY), null, "Closed yesterday");
assert.ok(toCandidate({ ...reply, deadline: "2026-12-30", deadline_quote: "" }, [lead], TODAY), "Closes today");
assert.equal(toCandidate({ ...reply, source: 2 }, [lead], TODAY), null, "Unknown source number");
assert.equal(toCandidate({ ...reply, professions: ["pilot"] }, [lead], TODAY), null);
for (const junk of [null, 3, "x", [], {}]) {
  assert.equal(toCandidate(junk, [lead], TODAY), null);
  assert.equal(parseCandidate(junk, TODAY), null);
}

// Page text keeps links and drops menus and scripts
const page = htmlToText(
  `<title>Lomba</title><nav>Menu</nav><script>track()</script><main><h1>Debat Hukum</h1><p>${"Isi. ".repeat(100)}</p>
   <p>Klik <a href="/daftar">di sini</a> atau <a href="javascript:alert(1)">ini</a></p></main><footer>Alamat</footer>`,
  "https://fh.contoh.ac.id/lomba"
);
assert.match(page, /di sini \[https:\/\/fh\.contoh\.ac\.id\/daftar\]/);
assert.doesNotMatch(page, /Menu|track|Alamat|javascript/);

console.log("SCRAPER_TESTS_PASS");
