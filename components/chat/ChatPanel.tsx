"use client";

import { useEffect, useRef, useState } from "react";
import { useScene } from "@/components/scene/SceneProvider";

type Msg = { role: "user" | "model"; text: string };

const SUGGESTIONS = [
  "What projects have you built? 🤖",
  "Tell me about Sentinel 🛡️",
  "What are your cybersecurity skills? 🔒",
];

/**
 * Visitor chat in a translucent glass card. Drives the scene: typing →
 * listening, request → thinking, streaming → talking, no-answer → confused.
 * Nabil's live reply is mirrored into the comic bubble on the scene card.
 */
export function ChatPanel() {
  const { setScene, setBubble, openBooking } = useScene();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  function onType(value: string) {
    setInput(value);
    if (!busy && value.trim()) setScene("listening");
  }

  async function send(message: string) {
    const text = message.trim();
    if (!text || busy) return;

    const history = messages.slice(-12);
    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    setBusy(true);
    setScene("thinking");
    setBubble({ text: "…", variant: "thought" });

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history }),
      });

      const contentType = res.headers.get("Content-Type") ?? "";
      if (contentType.includes("application/json")) {
        const data = (await res.json()) as { text?: string };
        const reply = data.text ?? "Something spilled ☕😅 — try again?";
        setMessages((m) => [...m, { role: "model", text: reply }]);
        setBubble({ text: reply, variant: "thought" });
        setScene("confused");
        return;
      }

      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);

      setScene("talking");
      setBubble({ text: "", variant: "speech" });
      setMessages((m) => [...m, { role: "model", text: "" }]);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        const snapshot = full;
        setBubble({ text: snapshot, variant: "speech" });
        setMessages((m) => [
          ...m.slice(0, -1),
          { role: "model", text: snapshot },
        ]);
      }

      if (/let'?s have a coffee/i.test(full)) setScene("coffee_invite");
    } catch {
      const reply = "Oops, I spilled the coffee ☕😅 Mind asking that again?";
      setMessages((m) => [...m, { role: "model", text: reply }]);
      setBubble({ text: reply, variant: "thought" });
      setScene("confused");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      aria-label="Chat with Nabil"
      className="flex min-h-[26rem] flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] shadow-[0_24px_60px_-16px_rgba(0,0,0,0.8)] backdrop-blur-2xl lg:min-h-0"
    >
      {/* header */}
      <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-glow opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-glow" />
          </span>
          <h2 className="text-sm font-semibold tracking-tight text-stone-100">
            Chat with Nabil
          </h2>
        </div>
        <span className="text-xs text-stone-500">answers from his real profile</span>
      </div>

      {/* messages */}
      <div
        ref={listRef}
        className="flex flex-1 flex-col gap-2.5 overflow-y-auto px-4 py-4"
      >
        {messages.length === 0 && (
          <p className="m-auto max-w-[240px] text-center text-sm leading-relaxed text-stone-500">
            Ask about his AI agents, cybersecurity work, or book a coffee ☕
          </p>
        )}
        {messages.map((m, i) => (
          <p
            key={i}
            className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
              m.role === "user"
                ? "self-end rounded-br-md bg-amber-glow font-medium text-espresso"
                : "self-start rounded-bl-md border border-white/[0.06] bg-zinc-900/80 text-stone-200"
            }`}
          >
            {m.text || "…"}
          </p>
        ))}
        {busy && messages[messages.length - 1]?.role === "user" && (
          <span className="flex gap-1 self-start rounded-2xl rounded-bl-md border border-white/[0.06] bg-zinc-900/80 px-3.5 py-2.5">
            {[0, 0.15, 0.3].map((d) => (
              <span
                key={d}
                className="h-1.5 w-1.5 animate-bounce rounded-full bg-amber-glow"
                style={{ animationDelay: `${d}s` }}
              />
            ))}
          </span>
        )}
      </div>

      {/* suggestions */}
      <div className="scrollbar-none flex gap-2 overflow-x-auto px-4 pb-2.5">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => void send(s)}
            disabled={busy}
            className="shrink-0 cursor-pointer whitespace-nowrap rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-stone-300 transition-colors duration-150 hover:border-amber-glow/40 hover:text-stone-100 active:scale-[0.97] disabled:opacity-40"
          >
            {s}
          </button>
        ))}
        <button
          onClick={openBooking}
          disabled={busy}
          className="shrink-0 cursor-pointer whitespace-nowrap rounded-full border border-amber-glow/30 bg-amber-glow/10 px-3 py-1.5 text-xs font-medium text-amber-glow transition-colors duration-150 hover:bg-amber-glow/20 active:scale-[0.97]"
        >
          ☕ Book a coffee
        </button>
      </div>

      {/* input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send(input);
        }}
        className="flex gap-2 border-t border-white/[0.06] p-3"
      >
        <input
          value={input}
          onChange={(e) => onType(e.target.value)}
          maxLength={500}
          placeholder="Ask Nabil anything…"
          aria-label="Your message"
          className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm text-stone-100 placeholder-stone-500 outline-none transition-colors duration-150 focus:border-amber-glow/50 focus:ring-1 focus:ring-amber-glow/30"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="cursor-pointer rounded-xl bg-amber-glow px-4 py-2.5 text-sm font-semibold text-espresso transition-transform duration-100 active:scale-[0.96] disabled:cursor-default disabled:opacity-40"
        >
          Send
        </button>
      </form>
    </section>
  );
}
