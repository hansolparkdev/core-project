import { redirect } from "next/navigation";

import { LoginButton } from "@/components/auth/login-button";
import { buildPasswordResetUrl } from "@/lib/keycloak";
import { getAccessToken } from "@/lib/tokens";

export default async function LoginPage() {
  const token = await getAccessToken();
  if (token) redirect("/");
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-md">
        <h1 className="mb-2 text-center text-2xl font-bold text-gray-900">
          Core System
        </h1>
        <p className="mb-6 text-center text-sm text-gray-500">관리자 로그인</p>
        <LoginButton />
        <div className="mt-4 text-center">
          <a
            href={buildPasswordResetUrl()}
            className="text-sm text-blue-600 hover:underline"
          >
            비밀번호 찾기
          </a>
        </div>
      </div>
    </main>
  );
}
