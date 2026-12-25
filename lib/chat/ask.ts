import type { ChatRequest } from "./request";

type Options = {
  signal: AbortSignal;
  /** What to tell the visitor when the server didn't get to explain itself. */
  offline: string;
  /** Called with the whole reply so far each time more of it arrives. */
  onText: (text: string) => void;
};

/** Sends the chat and resolves with the reply. Every error it throws has a message for the visitor. */
export async function askAssistant(chat: ChatRequest, { signal, offline, onText }: Options): Promise<string> {
  let response: Response;
  try {
    response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(chat),
      signal,
    });
  } catch {
    throw new Error(offline);
  }

  if (!response.ok || !response.body) {
    // Our route explains itself in JSON. The host's own error pages don't.
    const body = await response.json().catch(() => null);
    throw new Error(body?.error?.message ?? offline);
  }

  let reply = "";
  try {
    const decoder = new TextDecoder();
    const reader = response.body.getReader();
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
      // Chinese characters are several bytes long and can arrive in two halves.
      reply += decoder.decode(chunk.value, { stream: true });
      onText(reply);
    }
  } catch {
    throw new Error(offline);
  }
  return reply;
}
