import { SceneProvider } from "@/components/scene/SceneProvider";
import { SceneCard } from "@/components/scene/SceneCard";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { BookingLauncher, BookingPanel } from "@/components/booking/BookingPanel";

export default function Home() {
  return (
    <SceneProvider>
      <div className="relative min-h-dvh overflow-hidden bg-[#0c0a09] text-stone-100">
        {/* warm ambient light, echoing the café's pendant lamps */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-amber-glow/[0.07] blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 right-1/5 h-80 w-80 rounded-full bg-cafe-500/10 blur-3xl"
        />

        <div className="relative mx-auto flex min-h-dvh w-full max-w-6xl flex-col gap-5 px-4 py-5 sm:px-6 sm:py-7">
          <header className="flex items-center justify-between gap-3">
            <span className="font-display text-xl font-bold tracking-tight text-cream sm:text-2xl">
              Nabil&apos;s Café ☕
            </span>
            <nav className="flex items-center gap-2">
              <a
                href="/posts"
                className="hidden rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-sm text-stone-300 transition-colors duration-150 hover:bg-white/[0.08] hover:text-stone-100 sm:block"
              >
                Posts
              </a>
              <a
                href="/roadmap"
                className="hidden rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-sm text-stone-300 transition-colors duration-150 hover:bg-white/[0.08] hover:text-stone-100 sm:block"
              >
                Roadmap
              </a>
              <BookingLauncher className="cursor-pointer rounded-full border border-amber-glow/30 bg-amber-glow/10 px-3.5 py-1.5 text-sm font-medium text-amber-glow transition-colors duration-150 hover:bg-amber-glow/20 active:scale-[0.97]">
                ☕ Book a coffee
              </BookingLauncher>
              <a
                href="/simple"
                className="cursor-pointer rounded-full bg-cream px-3.5 py-1.5 text-sm font-semibold text-espresso transition-transform duration-100 hover:bg-white active:scale-[0.97]"
              >
                Recruiter? →
              </a>
            </nav>
          </header>

          <main className="grid flex-1 items-stretch gap-5 lg:grid-cols-[7fr_5fr]">
            <SceneCard />
            <ChatPanel />
          </main>

          <footer className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600">
            <span>Tauheed Ahmed Nabil · Copenhagen</span>
            <span className="flex gap-4">
              <a className="transition-colors duration-150 hover:text-stone-400" href="https://github.com/tauheednabil-TAN">
                GitHub
              </a>
              <a
                className="transition-colors duration-150 hover:text-stone-400"
                href="https://linkedin.com/in/tauheed-ahmed-nabil-26a1422b5"
              >
                LinkedIn
              </a>
            </span>
          </footer>
        </div>

        <BookingPanel />
      </div>
    </SceneProvider>
  );
}
