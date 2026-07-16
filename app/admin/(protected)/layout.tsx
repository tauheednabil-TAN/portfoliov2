import { redirect } from "next/navigation";
import Link from "next/link";
import { isAdmin } from "@/lib/auth";
import { LogoutButton } from "@/components/admin/LogoutButton";

/** Server-side auth gate for every admin page (login lives outside this group). */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await isAdmin())) redirect("/admin/login");

  return (
    <div className="min-h-screen bg-cafe-50">
      <nav className="flex flex-wrap items-center gap-4 border-b border-cafe-200 bg-white px-6 py-3">
        <span className="font-display font-bold text-cafe-800">
          Nabil&apos;s Café — Admin
        </span>
        <div className="flex gap-3 text-sm">
          <Link className="text-cafe-600 hover:text-cafe-900" href="/admin">
            Dashboard
          </Link>
          <Link
            className="text-cafe-600 hover:text-cafe-900"
            href="/admin/knowledge"
          >
            Knowledge
          </Link>
          <Link
            className="text-cafe-600 hover:text-cafe-900"
            href="/admin/bookings"
          >
            Bookings
          </Link>
          <Link
            className="text-cafe-600 hover:text-cafe-900"
            href="/admin/posts"
          >
            Posts
          </Link>
          <Link
            className="text-cafe-600 hover:text-cafe-900"
            href="/admin/roadmap"
          >
            Roadmap
          </Link>
        </div>
        <div className="ml-auto">
          <LogoutButton />
        </div>
      </nav>
      <div className="mx-auto max-w-4xl p-6">{children}</div>
    </div>
  );
}
