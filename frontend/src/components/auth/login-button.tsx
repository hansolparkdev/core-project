"use client";

import { buildAuthorizeUrl } from "@/lib/keycloak";

export function LoginButton() {
  function handleLogin() {
    window.location.href = buildAuthorizeUrl();
  }

  return (
    <button
      type="button"
      onClick={handleLogin}
      className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      로그인
    </button>
  );
}
