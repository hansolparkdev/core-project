"use client";

import { useState } from "react";

import { useResetAdminPassword } from "@/hooks/use-admins";
import { type AdminUser } from "@/lib/admin-api";

interface AdminResetPasswordDialogProps {
  open: boolean;
  admin: AdminUser | null;
  onClose: () => void;
}

export function AdminResetPasswordDialog({
  open,
  admin,
  onClose,
}: AdminResetPasswordDialogProps) {
  const [password, setPassword] = useState("");
  const [success, setSuccess] = useState(false);
  const { mutateAsync, isPending, error } = useResetAdminPassword();

  if (!open || !admin) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await mutateAsync({ id: admin!.id, data: { temporary_password: password } });
    setSuccess(true);
    setPassword("");
  }

  function handleClose() {
    setPassword("");
    setSuccess(false);
    onClose();
  }

  const errorMsg = error instanceof Error ? error.message : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">비밀번호 초기화</h2>
          <button onClick={handleClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>
        {success ? (
          <div className="space-y-4">
            <p className="text-sm text-green-600">비밀번호가 초기화되었습니다.</p>
            <div className="flex justify-end">
              <button
                onClick={handleClose}
                className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                확인
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-sm text-gray-600">
              <span className="font-medium">{admin.name}</span>의 임시 비밀번호를 설정합니다.
            </p>
            {errorMsg && <p className="text-sm text-red-600">{errorMsg}</p>}
            <div>
              <label className="mb-1 block text-sm font-medium">새 임시 비밀번호</label>
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-md border px-4 py-2 text-sm hover:bg-gray-50"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={isPending}
                className="rounded-md bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700 disabled:opacity-50"
              >
                {isPending ? "초기화 중..." : "초기화"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
