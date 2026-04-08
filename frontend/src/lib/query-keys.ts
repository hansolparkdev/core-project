export const queryKeys = {
  admins: (params?: Record<string, unknown>) => ["admins", params] as const,
  adminAuditLogs: (params?: Record<string, unknown>) => ["admin-audit-logs", params] as const,
  menuTree: () => ["menu-tree"] as const,
  myMenus: () => ["my-menus"] as const,
  profile: () => ["profile"] as const,
  auditLogs: (params?: Record<string, unknown>) => ["audit-logs", params] as const,
  settings: () => ["settings"] as const,
} as const;
