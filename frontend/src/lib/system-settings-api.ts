const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export interface SystemSetting {
  key: string;
  value: string;
  description: string | null;
  updated_at: string;
  updated_by: string | null;
}

export interface SystemSettingListResponse {
  items: SystemSetting[];
}

export interface SystemSettingBatchItem {
  key: string;
  value: string;
}

export interface SystemSettingBatchResponse {
  updated: number;
  items: SystemSetting[];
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

export async function getSettings(token: string): Promise<SystemSettingListResponse> {
  return apiFetch<SystemSettingListResponse>("/api/v1/system-settings", token);
}

export async function updateSetting(
  token: string,
  key: string,
  value: string
): Promise<SystemSetting> {
  return apiFetch<SystemSetting>(`/api/v1/system-settings/${key}`, token, {
    method: "PUT",
    body: JSON.stringify({ value }),
  });
}

export async function batchUpdateSettings(
  token: string,
  settings: SystemSettingBatchItem[]
): Promise<SystemSettingBatchResponse> {
  return apiFetch<SystemSettingBatchResponse>("/api/v1/system-settings", token, {
    method: "PATCH",
    body: JSON.stringify({ settings }),
  });
}
