"use client";

import { type AdminUser } from "@/lib/admin-api";

interface AdminTableProps {
  items: AdminUser[];
  total: number;
  page: number;
  size: number;
  isSuperAdmin: boolean;
  onEdit: (admin: AdminUser) => void;
  onDelete: (admin: AdminUser) => void;
  onRoleChange: (admin: AdminUser) => void;
  onResetPassword: (admin: AdminUser) => void;
  onPageChange: (page: number) => void;
}

function StatusBadge({ status }: { status: string }) {
  const cls =
    status === "active"
      ? "bg-green-100 text-green-800"
      : "bg-gray-100 text-gray-600";
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>
      {status === "active" ? "활성" : "비활성"}
    </span>
  );
}

function RoleBadge({ role }: { role: string }) {
  const cls =
    role === "super-admin"
      ? "bg-purple-100 text-purple-800"
      : "bg-blue-100 text-blue-800";
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>
      {role === "super-admin" ? "슈퍼관리자" : "관리자"}
    </span>
  );
}

export function AdminTable({
  items,
  total,
  page,
  size,
  isSuperAdmin,
  onEdit,
  onDelete,
  onRoleChange,
  onResetPassword,
  onPageChange,
}: AdminTableProps) {
  const totalPages = Math.ceil(total / size);

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-md border">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-gray-600">이름</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">이메일</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">역할</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">상태</th>
              {isSuperAdmin && (
                <th className="px-4 py-3 text-left font-medium text-gray-600">액션</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y">
            {items.map((admin) => (
              <tr key={admin.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">{admin.name}</td>
                <td className="px-4 py-3 text-gray-600">{admin.email}</td>
                <td className="px-4 py-3">
                  <RoleBadge role={admin.role} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={admin.status} />
                </td>
                {isSuperAdmin && (
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => onEdit(admin)}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        수정
                      </button>
                      <button
                        onClick={() => onRoleChange(admin)}
                        className="text-xs text-purple-600 hover:underline"
                      >
                        역할
                      </button>
                      <button
                        onClick={() => onResetPassword(admin)}
                        className="text-xs text-orange-600 hover:underline"
                      >
                        비번초기화
                      </button>
                      <button
                        onClick={() => onDelete(admin)}
                        className="text-xs text-red-600 hover:underline"
                      >
                        삭제
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td
                  colSpan={isSuperAdmin ? 5 : 4}
                  className="px-4 py-8 text-center text-gray-400"
                >
                  관리자가 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex justify-center gap-1">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => onPageChange(p)}
              className={`h-8 w-8 rounded text-sm ${
                p === page
                  ? "bg-blue-600 text-white"
                  : "border hover:bg-gray-50"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
