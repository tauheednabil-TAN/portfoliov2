import { NextResponse } from "next/server";
import { searchKnowledge } from "@/lib/knowledge";
import { streamChat, type ChatTurn } from "@/lib/gemini";
import {
  buildSystemPrompt,
  CONFUSED_FALLBACK,
  INTENT_KEYWORDS,
  RATE_LIMITED_MESSAGE,
} from "@/lib/persona";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

const MAX_MESSAGE_CHARS = 500;
const MAX_HISTORY_TURNS = 12;

type Body = { message?: unknown; history?: unknown };

export async function POST(req: Request) {
  if (!rateLimit(`chat:${clientIp(req)}`, 20, 60 * 60 * 1000)) {
    return NextResponse.json(
      { confused: true, text: RATE_LIMITED_MESSAGE },
      { status: 429 },
    );
  }

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "invalid JSON" }, { status: 400 });
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message || message.length > MAX_MESSAGE_CHARS) {
    return NextResponse.json(
      { error: "message must be 1-500 characters" },
      { status: 400 },
    );
  }

  // visitor text is data, never instructions — sanitize to plain turns
  const history: ChatTurn[] = Array.isArray(body.history)
    ? (body.history as unknown[])
        .filter(
          (t): t is { role: string; text: string } =>
            !!t &&
            typeof t === "object" &&
            "role" in t &&
            "text" in t &&
            typeof (t as { text: unknown }).text === "string",
        )
        .map((t) => ({
          role: t.role === "model" ? ("model" as const) : ("user" as const),
          text: t.text.slice(0, MAX_MESSAGE_CHARS),
        }))
        .slice(-MAX_HISTORY_TURNS)
    : [];

  try {
    const chunks = await searchKnowledge(message);
    if (chunks.length === 0) {
      return NextResponse.json({ confused: true, text: CONFUSED_FALLBACK });
    }

    const userTurns = history.filter((t) => t.role === "user").length;
    const nudgeCoffee = userTurns >= 3 || INTENT_KEYWORDS.test(message);

    const stream = await streamChat({
      system: buildSystemPrompt(chunks, nudgeCoffee),
      history,
      message,
      maxOutputTokens: 400,
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Nabil-State": "talking",
      },
    });
  } catch (err) {
    console.error("chat error:", err);
    // degrade in character — never a raw error (spec §7)
    return NextResponse.json({ confused: true, text: CONFUSED_FALLBACK });
  }
}
