import { type AuditLog } from "@/lib/audit-logs-api";

const CATEGORY_STYLES: Record<string, string> = {
  login: "bg-blue-100 text-blue-700",
  account: "bg-green-100 text-green-700",
  role: "bg-orange-100 text-orange-700",
  settings: "bg-purple-100 text-purple-700",
};

function CategoryBadge({ category }: { category: string }) {
  const style = CATEGORY_STYLES[category] ?? "bg-gray-100 text-gray-700";
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${style}`}>
      {category}
    </span>
  );
}

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
}

export const auditLogColumns: Column<AuditLog>[] = [
  {
    key: "created_at",
    header: "시각",
    render: (row) =>
      new Date(row.created_at).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" }),
  },
  {
    key: "category",
    header: "카테고리",
    render: (row) => <CategoryBadge category={row.category} />,
  },
  {
    key: "actor_email",
    header: "관리자",
    render: (row) => row.actor_email,
  },
  {
    key: "action",
    header: "액션",
    render: (row) => row.action,
  },
  {
    key: "description",
    header: "설명",
    render: (row) => row.description ?? "-",
  },
];
