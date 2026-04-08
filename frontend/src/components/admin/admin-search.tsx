"use client";

interface AdminSearchProps {
  search: string;
  status: string;
  role: string;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onRoleChange: (value: string) => void;
}

export function AdminSearch({
  search,
  status,
  role,
  onSearchChange,
  onStatusChange,
  onRoleChange,
}: AdminSearchProps) {
  return (
    <div className="flex flex-wrap gap-3 rounded-md border bg-white p-4">
      <input
        type="text"
        placeholder="이름 또는 이메일 검색"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        className="flex-1 min-w-40 rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
      />
      <select
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
        className="rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="">상태: 전체</option>
        <option value="active">활성</option>
        <option value="inactive">비활성</option>
      </select>
      <select
        value={role}
        onChange={(e) => onRoleChange(e.target.value)}
        className="rounded-md border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="">역할: 전체</option>
        <option value="super-admin">슈퍼관리자</option>
        <option value="admin">관리자</option>
      </select>
    </div>
  );
}
