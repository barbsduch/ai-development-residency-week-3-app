// The one file that talks to OpenRouter (ADR 0004, CI gate G2). Server only:
// the key comes in as an argument and is never logged or sent to the browser.
const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";

export interface ChatMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
}

export interface ToolCall {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
}

export type ChatResult =
  | { ok: true; message: ChatMessage }
  | { ok: false; status: number; appLimit?: boolean };

export async function chat(
  body: { model: string; messages: ChatMessage[]; tools?: readonly unknown[]; max_tokens?: number; temperature?: number },
  options: { apiKey: string; signal: AbortSignal; fetchImpl?: typeof fetch },
): Promise<ChatResult> {
  const doFetch = options.fetchImpl ?? fetch;
  try {
    const response = await doFetch(ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${options.apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://dance-tonight.vercel.app",
        "X-Title": "Dance Tonight",
      },
      body: JSON.stringify(body),
      signal: options.signal,
      cache: "no-store",
    });
    if (!response.ok) {
      // The whole app's free daily allowance is used up: every free model will refuse.
      const text = await response.text().catch(() => "");
      return { ok: false, status: response.status, appLimit: response.status === 429 && /free-models-per-day/.test(text) };
    }
    const data = await response.json();
    // OpenRouter can answer 200 with an error inside (for example a busy provider).
    if (data?.error) return { ok: false, status: Number(data.error.code) || 502 };
    const message = data?.choices?.[0]?.message;
    if (!message || typeof message !== "object") return { ok: false, status: 502 };
    return { ok: true, message: { role: "assistant", content: typeof message.content === "string" ? message.content : null, tool_calls: Array.isArray(message.tool_calls) ? message.tool_calls : undefined } };
  } catch {
    return { ok: false, status: 504 };
  }
}
