const API_BASE = "";

export interface AdminUser {
  id: string;
  keycloak_sub: string;
  email: string;
  name: string;
  role: string;
  status: string;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
}

export interface AdminCreatePayload {
  email: string;
  name: string;
  role: string;
  temporary_password: string;
}

export interface AdminUpdatePayload {
  name?: string;
  email?: string;
  status?: string;
}

export interface RoleChangePayload {
  role: string;
}

export interface RoleChangeResponse {
  id: string;
  role: string;
  updated: boolean;
}

export interface PasswordResetPayload {
  temporary_password: string;
}

export interface AuditLogItem {
  id: string;
  actor_id: string;
  actor_email: string;
  target_admin_id: string | null;
  target_admin_email: string | null;
  action: string;
  details: Record<string, unknown> | null;
  created_at: string;
}

export interface AdminListParams {
  page?: number;
  size?: number;
  search?: string;
  status?: string;
  role?: string;
}

export interface AuditLogParams {
  page?: number;
  size?: number;
  target_admin_id?: string;
  action?: string;
}

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers ?? {}),
    },
    credentials: "include",
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  if (res.status === 204 || res.headers.get("content-length") === "0") {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}

function buildQuery(params: Record<string, string | number | undefined>): string {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== "");
  if (!entries.length) return "";
  return "?" + entries.map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`).join("&");
}

export async function fetchAdmins(
  params: AdminListParams = {}
): Promise<PaginatedResponse<AdminUser>> {
  const qs = buildQuery(params as Record<string, string | number | undefined>);
  return apiFetch<PaginatedResponse<AdminUser>>(`/api/admins${qs}`);
}

export async function fetchAdmin(adminId: string): Promise<AdminUser> {
  return apiFetch<AdminUser>(`/api/admins/${adminId}`);
}

export async function createAdmin(data: AdminCreatePayload): Promise<AdminUser> {
  return apiFetch<AdminUser>("/api/admins", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateAdmin(
  adminId: string,
  data: AdminUpdatePayload
): Promise<AdminUser> {
  return apiFetch<AdminUser>(`/api/admins/${adminId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteAdmin(adminId: string): Promise<void> {
  await apiFetch<void>(`/api/admins/${adminId}`, { method: "DELETE" });
}

export async function changeAdminRole(
  adminId: string,
  data: RoleChangePayload
): Promise<RoleChangeResponse> {
  return apiFetch<RoleChangeResponse>(`/api/admins/${adminId}/role`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function resetAdminPassword(
  adminId: string,
  data: PasswordResetPayload
): Promise<{ reset: boolean }> {
  return apiFetch<{ reset: boolean }>(`/api/admins/${adminId}/reset-password`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function fetchProfile(): Promise<AdminUser> {
  return apiFetch<AdminUser>("/api/profile/me");
}

export async function updateProfile(
  data: Omit<AdminUpdatePayload, "status">
): Promise<AdminUser> {
  return apiFetch<AdminUser>("/api/profile/me", {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function fetchAuditLogs(
  params: AuditLogParams = {}
): Promise<PaginatedResponse<AuditLogItem>> {
  const qs = buildQuery(params as Record<string, string | number | undefined>);
  return apiFetch<PaginatedResponse<AuditLogItem>>(`/api/admins/audit-logs${qs}`);
}
