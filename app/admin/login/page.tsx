"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      router.replace("/admin");
      router.refresh();
    } else {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "Login failed.");
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-cafe-50 p-6">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-2xl border border-cafe-200 bg-white p-8 shadow-lg"
      >
        <h1 className="font-display text-2xl font-bold text-cafe-800">
          Admin ☕
        </h1>
        <label className="mt-4 block text-sm font-medium text-cafe-700">
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
            className="mt-1 w-full rounded-lg border border-cafe-300 px-3 py-2 focus:outline-2 focus:outline-amber-glow"
          />
        </label>
        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={busy || !password}
          className="mt-5 w-full cursor-pointer rounded-lg bg-cafe-700 py-2 font-semibold text-cream transition-colors hover:bg-cafe-800 disabled:cursor-default disabled:opacity-50"
        >
          {busy ? "Brewing…" : "Log in"}
        </button>
      </form>
    </main>
  );
}
