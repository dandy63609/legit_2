import { env, HttpError } from "./http.ts";

export interface LlmMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

/** Calls any provider that offers an OpenAI-compatible chat completions endpoint. */
export async function askLlm(messages: LlmMessage[], maxTokens: number): Promise<string> {
  const url = `${env("LLM_BASE_URL").replace(/\/$/, "")}/chat/completions`;
  const headers = {
    Authorization: `Bearer ${env("LLM_API_KEY")}`,
    "Content-Type": "application/json",
  };
  const body = JSON.stringify({
    model: env("LLM_MODEL"),
    messages,
    max_completion_tokens: maxTokens,
  });

  try {
    const res = await fetch(url, {
      method: "POST",
      headers,
      body,
      signal: AbortSignal.timeout(120_000),
    });
    if (!res.ok) throw new Error(`${res.status} ${(await res.text()).slice(0, 500)}`);
    const text = (await res.json()).choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error("empty reply");
    return text;
  } catch (error) {
    console.error("AI provider failed:", error);
    throw new HttpError(502, "ai_unavailable");
  }
}
