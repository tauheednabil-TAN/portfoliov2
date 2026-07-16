import type { Metadata } from "next";
import Link from "next/link";
import { listKnowledgeSources } from "@/lib/knowledge";
import { SEED_SOURCES } from "@/lib/seed-knowledge";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Tauheed Ahmed Nabil — CV",
  description:
    "CS Student · Agentic AI & Automation Builder · Cybersecurity · QA Tester. Copenhagen, Denmark. Projects: Sentinel, LoanSage, OrderBot, FlowOps.",
  openGraph: {
    title: "Tauheed Ahmed Nabil — CV",
    description:
      "CS Student · Agentic AI & Automation Builder · Cybersecurity · QA Tester — Copenhagen.",
    type: "profile",
  },
};

const SECTION_ORDER: { key: string; heading: string }[] = [
  { key: "about", heading: "About" },
  { key: "skills", heading: "Skills" },
  { key: "projects", heading: "Projects" },
  { key: "experience", heading: "Experience" },
  { key: "education", heading: "Education" },
  { key: "certifications", heading: "Certifications & achievements" },
  { key: "currently-learning", heading: "Currently learning" },
  { key: "fun-facts", heading: "Fun facts" },
];

/**
 * Zero-animation recruiter view. Sourced from the same knowledge base the
 * chat uses (admin-editable), so the two never diverge; falls back to the
 * seed content until the DB is configured.
 */
export default async function SimplePage() {
  let sources: { name: string; content: string }[];
  try {
    sources = await listKnowledgeSources();
    if (sources.length === 0) sources = SEED_SOURCES;
  } catch {
    sources = SEED_SOURCES;
  }
  const byName = new Map(sources.map((s) => [s.name, s.content]));

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <header>
        <h1 className="text-3xl font-bold text-cafe-900">Tauheed Ahmed Nabil</h1>
        <p className="mt-1 text-cafe-600">
          CS Student · Agentic AI &amp; Automation Builder · Cybersecurity · QA
          Tester — Copenhagen, Denmark
        </p>
        <nav className="mt-4 flex flex-wrap gap-2 text-sm">
          <a
            href="https://github.com/tauheednabil-TAN"
            className="rounded-full bg-cafe-100 px-3 py-1 font-medium text-cafe-800 hover:bg-cafe-200"
          >
            GitHub
          </a>
          <a
            href="https://linkedin.com/in/tauheed-ahmed-nabil-26a1422b5"
            className="rounded-full bg-cafe-100 px-3 py-1 font-medium text-cafe-800 hover:bg-cafe-200"
          >
            LinkedIn
          </a>
          <Link
            href="/#coffee"
            className="rounded-full bg-amber-glow px-3 py-1 font-semibold text-espresso hover:opacity-90"
          >
            ☕ Book a 30-min chat
          </Link>
          <Link
            href="/posts"
            className="rounded-full bg-cafe-100 px-3 py-1 font-medium text-cafe-800 hover:bg-cafe-200"
          >
            Posts
          </Link>
          <Link
            href="/roadmap"
            className="rounded-full bg-cafe-100 px-3 py-1 font-medium text-cafe-800 hover:bg-cafe-200"
          >
            Roadmap
          </Link>
          <Link
            href="/"
            className="rounded-full bg-cafe-100 px-3 py-1 font-medium text-cafe-800 hover:bg-cafe-200"
          >
            ✨ Full café experience
          </Link>
        </nav>
      </header>

      {SECTION_ORDER.map(({ key, heading }) => {
        const content = byName.get(key);
        if (!content) return null;
        return (
          <section key={key} className="mt-8">
            <h2 className="border-b border-cafe-200 pb-1 text-lg font-bold text-cafe-800">
              {heading}
            </h2>
            <div className="mt-3 space-y-2 text-[15px] leading-relaxed text-cafe-900">
              {content.split("\n").filter(Boolean).map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          </section>
        );
      })}

      <footer className="mt-12 border-t border-cafe-200 pt-4 text-sm text-cafe-500">
        Prefer it cozy? Visit{" "}
        <Link className="underline" href="/">
          the full café experience
        </Link>{" "}
        ☕
      </footer>
    </main>
  );
}
