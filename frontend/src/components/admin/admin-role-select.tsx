"use client";

import { useEffect, useState } from "react";

import { useChangeAdminRole } from "@/hooks/use-admins";
import { type AdminUser } from "@/lib/admin-api";

interface AdminRoleSelectProps {
  open: boolean;
  admin: AdminUser | null;
  onClose: () => void;
}

const ROLES = [
  { value: "admin", label: "관리자" },
  { value: "super-admin", label: "슈퍼관리자" },
];

export function AdminRoleSelect({ open, admin, onClose }: AdminRoleSelectProps) {
  const [selectedRole, setSelectedRole] = useState("admin");
  const { mutateAsync, isPending, error } = useChangeAdminRole();

  useEffect(() => {
    if (admin) setSelectedRole(admin.role);
  }, [admin]);

  if (!open || !admin) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await mutateAsync({ id: admin!.id, data: { role: selectedRole } });
    onClose();
  }

  const errorMsg = error instanceof Error ? error.message : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">역할 변경</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>
        <p className="mb-4 text-sm text-gray-600">
          <span className="font-medium">{admin.name}</span>의 역할을 변경합니다.
        </p>
        {errorMsg && <p className="mb-3 text-sm text-red-600">{errorMsg}</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          >
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
          <div className="flex justify-end gap-2">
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
              className="rounded-md bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 disabled:opacity-50"
            >
              {isPending ? "변경 중..." : "변경"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
