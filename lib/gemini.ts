import "server-only";

const BASE = "https://generativelanguage.googleapis.com/v1beta";
const EMBED_MODEL = "gemini-embedding-001";
const CHAT_MODEL = "gemini-2.5-flash";
const EMBED_DIM = 768;

function apiKey() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set");
  return key;
}

/** Vectors must be re-normalized when outputDimensionality < native size. */
function normalize(v: number[]): number[] {
  const norm = Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1;
  return v.map((x) => x / norm);
}

export async function embedTexts(
  texts: string[],
  taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY",
): Promise<number[][]> {
  const out: number[][] = [];
  for (let i = 0; i < texts.length; i += 50) {
    const batch = texts.slice(i, i + 50);
    const res = await fetch(`${BASE}/models/${EMBED_MODEL}:batchEmbedContents`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey(),
      },
      body: JSON.stringify({
        requests: batch.map((text) => ({
          model: `models/${EMBED_MODEL}`,
          content: { parts: [{ text }] },
          taskType,
          outputDimensionality: EMBED_DIM,
        })),
      }),
    });
    if (!res.ok) {
      throw new Error(`Gemini embed failed: ${res.status} ${await res.text()}`);
    }
    const data = (await res.json()) as { embeddings: { values: number[] }[] };
    out.push(...data.embeddings.map((e) => normalize(e.values)));
  }
  return out;
}

export type ChatTurn = { role: "user" | "model"; text: string };

/**
 * Streams a Gemini reply. Returns a web ReadableStream of plain text chunks.
 */
export async function streamChat(opts: {
  system: string;
  history: ChatTurn[];
  message: string;
  maxOutputTokens?: number;
}): Promise<ReadableStream<Uint8Array>> {
  const res = await fetch(
    `${BASE}/models/${CHAT_MODEL}:streamGenerateContent?alt=sse`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey(),
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: opts.system }] },
        contents: [
          ...opts.history.map((t) => ({
            role: t.role,
            parts: [{ text: t.text }],
          })),
          { role: "user", parts: [{ text: opts.message }] },
        ],
        generationConfig: {
          maxOutputTokens: opts.maxOutputTokens ?? 400,
          temperature: 0.8,
        },
      }),
    },
  );
  if (!res.ok || !res.body) {
    throw new Error(`Gemini chat failed: ${res.status} ${await res.text()}`);
  }

  // Re-emit the SSE stream as plain text chunks
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { done, value } = await reader.read();
      if (done) {
        controller.close();
        return;
      }
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === "[DONE]") continue;
        try {
          const json = JSON.parse(payload) as {
            candidates?: { content?: { parts?: { text?: string }[] } }[];
          };
          const text =
            json.candidates?.[0]?.content?.parts
              ?.map((p) => p.text ?? "")
              .join("") ?? "";
          if (text) controller.enqueue(encoder.encode(text));
        } catch {
          // partial JSON split across chunks — extremely rare with alt=sse; skip
        }
      }
    },
    cancel(reason) {
      void reader.cancel(reason);
    },
  });
}
