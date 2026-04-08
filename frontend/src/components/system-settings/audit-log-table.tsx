"use client";

import { type AuditLog } from "@/lib/audit-logs-api";
import { auditLogColumns } from "./audit-log-columns";
import { AuditLogFilters } from "./audit-log-filters";

interface PaginationProps {
  page: number;
  size: number;
  total: number;
  onPageChange: (page: number) => void;
}

function Pagination({ page, size, total, onPageChange }: PaginationProps) {
  const totalPages = Math.ceil(total / size);
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-gray-600">
        총 {total}건 ({page}/{totalPages} 페이지)
      </span>
      <div className="flex gap-1">
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="rounded px-3 py-1 text-sm disabled:opacity-40 hover:bg-gray-100"
        >
          이전
        </button>
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="rounded px-3 py-1 text-sm disabled:opacity-40 hover:bg-gray-100"
        >
          다음
        </button>
      </div>
    </div>
  );
}

interface AuditLogTableProps {
  logs: AuditLog[];
  total: number;
  page: number;
  size: number;
  search: string;
  category: string;
  dateFrom: string;
  dateTo: string;
  onSearchChange: (v: string) => void;
  onCategoryChange: (v: string) => void;
  onDateFromChange: (v: string) => void;
  onDateToChange: (v: string) => void;
  onPageChange: (page: number) => void;
}

export function AuditLogTable({
  logs,
  total,
  page,
  size,
  search,
  category,
  dateFrom,
  dateTo,
  onSearchChange,
  onCategoryChange,
  onDateFromChange,
  onDateToChange,
  onPageChange,
}: AuditLogTableProps) {
  return (
    <div className="space-y-4">
      <AuditLogFilters
        search={search}
        category={category}
        dateFrom={dateFrom}
        dateTo={dateTo}
        onSearchChange={onSearchChange}
        onCategoryChange={onCategoryChange}
        onDateFromChange={onDateFromChange}
        onDateToChange={onDateToChange}
      />
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {auditLogColumns.map((col) => (
                <th
                  key={col.key}
                  className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500"
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {logs.length === 0 ? (
              <tr>
                <td
                  colSpan={auditLogColumns.length}
                  className="px-4 py-8 text-center text-sm text-gray-400"
                >
                  데이터가 없습니다
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  {auditLogColumns.map((col) => (
                    <td key={col.key} className="px-4 py-3 text-sm text-gray-700">
                      {col.render(log)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <Pagination page={page} size={size} total={total} onPageChange={onPageChange} />
    </div>
  );
}
