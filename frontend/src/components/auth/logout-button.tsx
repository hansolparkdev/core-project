"use client";

import { useRouter } from "next/navigation";

export function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    const res = await fetch("/api/auth/logout", { method: "POST" });
    if (res.ok) {
      const data = (await res.json()) as { logout_url?: string };
      if (data.logout_url) {
        window.location.href = data.logout_url;
      } else {
        router.push("/login");
      }
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="rounded-md bg-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400"
    >
      로그아웃
    </button>
  );
}
