"use client";

import { useDeleteAdmin } from "@/hooks/use-admins";
import { type AdminUser } from "@/lib/admin-api";

interface AdminDeleteDialogProps {
  open: boolean;
  admin: AdminUser | null;
  onClose: () => void;
}

export function AdminDeleteDialog({ open, admin, onClose }: AdminDeleteDialogProps) {
  const { mutateAsync, isPending, error } = useDeleteAdmin();

  if (!open || !admin) return null;

  async function handleDelete() {
    await mutateAsync(admin!.id);
    onClose();
  }

  const errorMsg = error instanceof Error ? error.message : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-sm rounded-lg bg-white p-6 shadow-xl">
        <h2 className="mb-2 text-lg font-semibold">관리자 삭제</h2>
        <p className="mb-4 text-sm text-gray-600">
          <span className="font-medium">{admin.name}</span> ({admin.email}) 관리자를 삭제하시겠습니까?
          이 작업은 되돌릴 수 없습니다.
        </p>
        {errorMsg && <p className="mb-3 text-sm text-red-600">{errorMsg}</p>}
        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-md border px-4 py-2 text-sm hover:bg-gray-50"
          >
            취소
          </button>
          <button
            onClick={handleDelete}
            disabled={isPending}
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {isPending ? "삭제 중..." : "삭제"}
          </button>
        </div>
      </div>
    </div>
  );
}
