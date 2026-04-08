"use client";

import { type AuditLogItem, type PaginatedResponse } from "@/lib/admin-api";

interface AdminAuditLogTableProps {
  data: PaginatedResponse<AuditLogItem> | null;
  isLoading: boolean;
  onPageChange: (page: number) => void;
}

const ACTION_LABELS: Record<string, string> = {
  created: "생성",
  updated: "수정",
  deleted: "삭제",
  role_changed: "역할변경",
  password_reset: "비번초기화",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("ko-KR");
}

export function AdminAuditLogTable({
  data,
  isLoading,
  onPageChange,
}: AdminAuditLogTableProps) {
  if (isLoading) {
    return <p className="py-8 text-center text-gray-400">로딩 중...</p>;
  }
  if (!data) return null;

  const totalPages = Math.ceil(data.total / data.size);

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-md border">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-gray-600">액션</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">수행자</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">대상</th>
              <th className="px-4 py-3 text-left font-medium text-gray-600">일시</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {data.items.map((log) => (
              <tr key={log.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <span className="rounded bg-gray-100 px-2 py-0.5 text-xs">
                    {ACTION_LABELS[log.action] ?? log.action}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-600">{log.actor_email}</td>
                <td className="px-4 py-3 text-gray-600">
                  {log.target_admin_email ?? "-"}
                </td>
                <td className="px-4 py-3 text-gray-400">{formatDate(log.created_at)}</td>
              </tr>
            ))}
            {data.items.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                  감사 로그가 없습니다.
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
                p === data.page ? "bg-blue-600 text-white" : "border hover:bg-gray-50"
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
