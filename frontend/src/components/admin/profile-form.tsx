"use client";

import { useEffect, useState } from "react";

import { type AdminUser } from "@/lib/admin-api";

interface ProfileFormProps {
  profile: AdminUser;
  isSaving: boolean;
  error: string | null;
  onSave: (data: { name?: string; email?: string }) => Promise<void>;
}

function formatDate(iso: string | null) {
  if (!iso) return "-";
  return new Date(iso).toLocaleString("ko-KR");
}

export function ProfileForm({ profile, isSaving, error, onSave }: ProfileFormProps) {
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);

  useEffect(() => {
    setName(profile.name);
    setEmail(profile.email);
  }, [profile]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await onSave({ name, email });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-md border bg-white p-6">
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div>
        <label htmlFor="profile-name" className="mb-1 block text-sm font-medium">이름</label>
        <input
          id="profile-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div>
        <label htmlFor="profile-email" className="mb-1 block text-sm font-medium">이메일</label>
        <input
          id="profile-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-500">역할</label>
        <p className="text-sm text-gray-700">
          {profile.role === "super-admin" ? "슈퍼관리자" : "관리자"}
          <span className="ml-2 text-xs text-gray-400">(변경 불가)</span>
        </p>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-500">상태</label>
        <p className="text-sm text-gray-700">
          {profile.status === "active" ? "활성" : "비활성"}
          <span className="ml-2 text-xs text-gray-400">(변경 불가)</span>
        </p>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-500">마지막 로그인</label>
        <p className="text-sm text-gray-700">{formatDate(profile.last_login_at)}</p>
      </div>
      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {isSaving ? "저장 중..." : "저장"}
        </button>
      </div>
    </form>
  );
}
