const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export interface MenuTreeItem {
  id: string;
  parent_id: string | null;
  name: string;
  path: string;
  icon: string | null;
  sort_order: number;
  is_active: boolean;
  roles: string[];
  children: MenuTreeItem[];
}

export interface MyMenuTreeItem {
  id: string;
  name: string;
  path: string;
  icon: string | null;
  children: MyMenuTreeItem[];
}

export interface MenuCreatePayload {
  name: string;
  path: string;
  icon?: string | null;
  parent_id?: string | null;
  sort_order: number;
  is_active: boolean;
  roles: string[];
}

export interface MenuUpdatePayload {
  name?: string;
  path?: string;
  icon?: string | null;
  parent_id?: string | null;
  sort_order?: number;
  is_active?: boolean;
  roles?: string[];
}

export interface ReorderItem {
  id: string;
  sort_order: number;
}

async function apiFetch<T>(path: string, token: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(body || `API error: ${res.status}`);
  }
  if (res.status === 204) return undefined as unknown as T;
  return res.json() as Promise<T>;
}

export async function getMenuTree(token: string): Promise<{ items: MenuTreeItem[] }> {
  return apiFetch("/api/v1/menus", token);
}

export async function getMyMenus(token: string): Promise<{ items: MyMenuTreeItem[] }> {
  return apiFetch("/api/v1/menus/me", token);
}

export async function createMenu(token: string, data: MenuCreatePayload): Promise<MenuTreeItem> {
  return apiFetch("/api/v1/menus", token, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateMenu(
  token: string,
  menuId: string,
  data: MenuUpdatePayload
): Promise<MenuTreeItem> {
  return apiFetch(`/api/v1/menus/${menuId}`, token, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteMenu(token: string, menuId: string): Promise<void> {
  return apiFetch(`/api/v1/menus/${menuId}`, token, { method: "DELETE" });
}

export async function reorderMenus(
  token: string,
  parentId: string | null,
  items: ReorderItem[]
): Promise<{ updated: boolean }> {
  return apiFetch("/api/v1/menus/reorder", token, {
    method: "PATCH",
    body: JSON.stringify({ parent_id: parentId, items }),
  });
}

export async function getMenuRoles(
  token: string,
  menuId: string
): Promise<{ menu_id: string; roles: string[] }> {
  return apiFetch(`/api/v1/menus/${menuId}/roles`, token);
}

export async function setMenuRoles(
  token: string,
  menuId: string,
  roles: string[]
): Promise<{ menu_id: string; roles: string[] }> {
  return apiFetch(`/api/v1/menus/${menuId}/roles`, token, {
    method: "PUT",
    body: JSON.stringify({ roles }),
  });
}
