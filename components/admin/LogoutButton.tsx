"use client";

import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        await fetch("/api/admin/logout", { method: "POST" });
        router.replace("/admin/login");
        router.refresh();
      }}
      className="cursor-pointer rounded-lg border border-cafe-300 px-3 py-1 text-sm text-cafe-600 transition-colors hover:bg-cafe-100"
    >
      Log out
    </button>
  );
}
