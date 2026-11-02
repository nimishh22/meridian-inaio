import "server-only";

/**
 * Minimal client for any OpenAI-compatible chat-completions API (Groq, OpenRouter, Together,
 * a self-hosted vLLM/Ollama server, ...). Configured entirely by env:
 *   AI_API_KEY   provider key (server only)
 *   AI_BASE_URL  default https://api.groq.com/openai/v1
 *   AI_MODEL     model id from the provider's model list
 */
export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export class AiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

export const aiConfigured = () => !!process.env.AI_API_KEY && !!process.env.AI_MODEL;

export async function chat(messages: ChatMessage[], opts: { maxTokens?: number; temperature?: number; timeoutMs?: number } = {}): Promise<string> {
  const base = (process.env.AI_BASE_URL || "https://api.groq.com/openai/v1").replace(/\/+$/, "");
  const res = await fetch(`${base}/chat/completions`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${process.env.AI_API_KEY}` },
    body: JSON.stringify({ model: process.env.AI_MODEL, messages, max_tokens: opts.maxTokens ?? 800, temperature: opts.temperature ?? 0.3 }),
    signal: AbortSignal.timeout(opts.timeoutMs ?? 25_000),
  });
  if (!res.ok) throw new AiError(`AI provider returned ${res.status}`, res.status);
  const data = (await res.json()) as { choices?: { message?: { content?: string | null }; finish_reason?: string }[] };
  const choice = data.choices?.[0];
  if (choice?.finish_reason === "content_filter") return "";
  // Some open-weight reasoning models wrap private reasoning in <think> tags; never show it.
  return (choice?.message?.content ?? "").replace(/<think>[\s\S]*?<\/think>/g, "").trim();
}
