const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export interface AuditLog {
  id: string;
  category: string;
  action: string;
  actor_id: string | null;
  actor_email: string;
  target_type: string | null;
  target_id: string | null;
  description: string | null;
  extra: Record<string, unknown> | null;
  created_at: string;
}

export interface AuditLogListResponse {
  items: AuditLog[];
  total: number;
  page: number;
  size: number;
}

export interface AuditLogQueryParams {
  page?: number;
  size?: number;
  category?: string;
  search?: string;
  date_from?: string;
  date_to?: string;
}

async function apiFetch<T>(
  path: string,
  token: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options?.headers ?? {}),
    },
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json() as Promise<T>;
}

export async function getAuditLogs(
  token: string,
  params: AuditLogQueryParams = {}
): Promise<AuditLogListResponse> {
  const query = new URLSearchParams();
  if (params.page) query.set("page", String(params.page));
  if (params.size) query.set("size", String(params.size));
  if (params.category) query.set("category", params.category);
  if (params.search) query.set("search", params.search);
  if (params.date_from) query.set("date_from", params.date_from);
  if (params.date_to) query.set("date_to", params.date_to);

  const qs = query.toString();
  return apiFetch<AuditLogListResponse>(
    `/api/v1/audit-logs${qs ? `?${qs}` : ""}`,
    token
  );
}
