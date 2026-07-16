import Link from "next/link";

export default function AdminDashboard() {
  return (
    <main>
      <h1 className="font-display text-2xl font-bold text-cafe-800">
        Dashboard
      </h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link
          href="/admin/posts"
          className="rounded-2xl border border-cafe-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
        >
          <h2 className="font-display text-lg font-bold text-cafe-800">
            Posts ✍️
          </h2>
          <p className="mt-1 text-sm text-cafe-600">
            Write daily thoughts — markdown, images, tags, drafts.
          </p>
        </Link>
        <Link
          href="/admin/roadmap"
          className="rounded-2xl border border-cafe-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
        >
          <h2 className="font-display text-lg font-bold text-cafe-800">
            Roadmap 🗺️
          </h2>
          <p className="mt-1 text-sm text-cafe-600">
            Edit the journey map — milestones, sub-steps, statuses.
          </p>
        </Link>
        <Link
          href="/admin/bookings"
          className="rounded-2xl border border-cafe-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
        >
          <h2 className="font-display text-lg font-bold text-cafe-800">
            Bookings ☕
          </h2>
          <p className="mt-1 text-sm text-cafe-600">
            Approve or decline pending coffee requests; set availability hours.
          </p>
        </Link>
        <Link
          href="/admin/knowledge"
          className="rounded-2xl border border-cafe-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
        >
          <h2 className="font-display text-lg font-bold text-cafe-800">
            Knowledge 🧠
          </h2>
          <p className="mt-1 text-sm text-cafe-600">
            Edit what anime-Nabil knows — the chat answers only from these
            blocks.
          </p>
        </Link>
      </div>
    </main>
  );
}
