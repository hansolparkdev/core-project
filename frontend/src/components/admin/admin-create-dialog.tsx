"use client";

import { useState } from "react";

import { useCreateAdmin } from "@/hooks/use-admins";
import { type AdminCreatePayload } from "@/lib/admin-api";

interface AdminCreateDialogProps {
  open: boolean;
  onClose: () => void;
}

const INITIAL: AdminCreatePayload = {
  email: "",
  name: "",
  role: "admin",
  temporary_password: "",
};

export function AdminCreateDialog({ open, onClose }: AdminCreateDialogProps) {
  const [form, setForm] = useState<AdminCreatePayload>(INITIAL);
  const { mutateAsync, isPending, error } = useCreateAdmin();

  if (!open) return null;

  function handleChange(key: keyof AdminCreatePayload, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await mutateAsync(form);
    setForm(INITIAL);
    onClose();
  }

  const errorMsg = error instanceof Error ? error.message : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">관리자 추가</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>
        {errorMsg && <p className="mb-3 text-sm text-red-600">{errorMsg}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">이름</label>
            <input
              required
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">이메일</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => handleChange("email", e.target.value)}
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">역할</label>
            <select
              value={form.role}
              onChange={(e) => handleChange("role", e.target.value)}
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="admin">관리자</option>
              <option value="super-admin">슈퍼관리자</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">임시 비밀번호</label>
            <input
              required
              type="password"
              value={form.temporary_password}
              onChange={(e) => handleChange("temporary_password", e.target.value)}
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border px-4 py-2 text-sm hover:bg-gray-50"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {isPending ? "생성 중..." : "생성"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
