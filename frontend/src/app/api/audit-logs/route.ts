import { cookies } from "next/headers";

import { getAuditLogs, type AuditLogQueryParams } from "@/lib/audit-logs-api";

export async function GET(request: Request): Promise<Response> {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  if (!token) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const params: AuditLogQueryParams = {
    page: searchParams.get("page") ? Number(searchParams.get("page")) : undefined,
    size: searchParams.get("size") ? Number(searchParams.get("size")) : undefined,
    category: searchParams.get("category") ?? undefined,
    search: searchParams.get("search") ?? undefined,
    date_from: searchParams.get("date_from") ?? undefined,
    date_to: searchParams.get("date_to") ?? undefined,
  };

  try {
    const data = await getAuditLogs(token, params);
    return Response.json(data);
  } catch {
    return Response.json({ error: "Failed to fetch audit logs" }, { status: 500 });
  }
}
