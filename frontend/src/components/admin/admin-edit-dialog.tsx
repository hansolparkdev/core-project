"use client";

import { useEffect, useState } from "react";

import { useUpdateAdmin } from "@/hooks/use-admins";
import { type AdminUpdatePayload, type AdminUser } from "@/lib/admin-api";

interface AdminEditDialogProps {
  open: boolean;
  admin: AdminUser | null;
  onClose: () => void;
}

export function AdminEditDialog({ open, admin, onClose }: AdminEditDialogProps) {
  const [form, setForm] = useState<AdminUpdatePayload>({});
  const { mutateAsync, isPending, error } = useUpdateAdmin();

  useEffect(() => {
    if (admin) {
      setForm({ name: admin.name, email: admin.email, status: admin.status });
    }
  }, [admin]);

  if (!open || !admin) return null;

  function handleChange(key: keyof AdminUpdatePayload, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await mutateAsync({ id: admin!.id, data: form });
    onClose();
  }

  const errorMsg = error instanceof Error ? error.message : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">관리자 수정</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>
        {errorMsg && <p className="mb-3 text-sm text-red-600">{errorMsg}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">이름</label>
            <input
              value={form.name ?? ""}
              onChange={(e) => handleChange("name", e.target.value)}
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">이메일</label>
            <input
              type="email"
              value={form.email ?? ""}
              onChange={(e) => handleChange("email", e.target.value)}
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">상태</label>
            <select
              value={form.status ?? "active"}
              onChange={(e) => handleChange("status", e.target.value)}
              className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="active">활성</option>
              <option value="inactive">비활성</option>
            </select>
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
              {isPending ? "저장 중..." : "저장"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
