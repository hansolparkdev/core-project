"use client";

const CATEGORIES = [
  { label: "전체", value: "" },
  { label: "로그인", value: "login" },
  { label: "계정", value: "account" },
  { label: "역할", value: "role" },
  { label: "설정", value: "settings" },
];

interface AuditLogFiltersProps {
  search: string;
  category: string;
  dateFrom: string;
  dateTo: string;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onDateFromChange: (value: string) => void;
  onDateToChange: (value: string) => void;
}

export function AuditLogFilters({
  search,
  category,
  dateFrom,
  dateTo,
  onSearchChange,
  onCategoryChange,
  onDateFromChange,
  onDateToChange,
}: AuditLogFiltersProps) {
  return (
    <div className="flex flex-wrap gap-3">
      <input
        type="text"
        placeholder="관리자 이메일 또는 설명 검색"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      />
      <select
        value={category}
        onChange={(e) => onCategoryChange(e.target.value)}
        className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      >
        {CATEGORIES.map((cat) => (
          <option key={cat.value} value={cat.value}>
            {cat.label}
          </option>
        ))}
      </select>
      <input
        type="datetime-local"
        value={dateFrom}
        onChange={(e) => onDateFromChange(e.target.value)}
        className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      />
      <input
        type="datetime-local"
        value={dateTo}
        onChange={(e) => onDateToChange(e.target.value)}
        className="rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      />
    </div>
  );
}
