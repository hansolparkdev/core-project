const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export interface UserInfo {
  id: string;
  keycloak_sub: string;
  email: string;
  name: string;
  role: string;
  status: string;
  last_login_at: string | null;
}

export interface LoginHistoryItem {
  id: string;
  user_id: string;
  user_email: string;
  ip_address: string;
  user_agent: string | null;
  success: boolean;
  created_at: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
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

export async function fetchMe(token: string): Promise<UserInfo> {
  return apiFetch<UserInfo>("/api/v1/auth/me", token);
}

export async function recordLoginHistory(
  token: string,
  ipAddress: string,
  userAgent: string
): Promise<{ id: string; recorded: boolean }> {
  return apiFetch("/api/v1/auth/login-history", token, {
    method: "POST",
    body: JSON.stringify({ ip_address: ipAddress, user_agent: userAgent }),
  });
}

export async function fetchLogoutUrl(
  token: string,
  redirectUri?: string
): Promise<{ logout_url: string }> {
  const params = redirectUri
    ? `?redirect_uri=${encodeURIComponent(redirectUri)}`
    : "";
  return apiFetch(`/api/v1/auth/logout-url${params}`, token);
}
