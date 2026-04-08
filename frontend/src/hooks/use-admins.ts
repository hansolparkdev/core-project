"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { apiClient } from "@/lib/axios";
import { queryKeys } from "@/lib/query-keys";
import type {
  AdminListParams,
  AdminUser,
  PaginatedResponse,
  AdminCreatePayload,
  AdminUpdatePayload,
  RoleChangePayload,
  PasswordResetPayload,
} from "@/lib/admin-api";

async function fetchAdminsFn(params: AdminListParams) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== "") qs.set(k, String(v));
  });
  const res = await apiClient.get<PaginatedResponse<AdminUser>>(
    `/api/admins?${qs.toString()}`
  );
  return res.data;
}

export function useAdmins() {
  const queryClient = useQueryClient();
  const [params, setParamsState] = useState<AdminListParams>({ page: 1, size: 20 });

  const query = useQuery({
    queryKey: queryKeys.admins(params as Record<string, unknown>),
    queryFn: () => fetchAdminsFn(params),
  });

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admins"] });
  };

  return {
    data: query.data ?? null,
    isLoading: query.isLoading,
    error: query.error ? String(query.error) : null,
    params,
    refresh,
    setSearch: (search: string) => setParamsState((p) => ({ ...p, search, page: 1 })),
    setStatus: (status: string) => setParamsState((p) => ({ ...p, status, page: 1 })),
    setRole: (role: string) => setParamsState((p) => ({ ...p, role, page: 1 })),
    setPage: (page: number) => setParamsState((p) => ({ ...p, page })),
  };
}

export function useCreateAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: AdminCreatePayload) => {
      const res = await apiClient.post<AdminUser>("/api/admins", data);
      return res.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admins"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-audit-logs"] });
    },
  });
}

export function useUpdateAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: AdminUpdatePayload }) => {
      const res = await apiClient.put<AdminUser>(`/api/admins/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admins"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-audit-logs"] });
    },
  });
}

export function useDeleteAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/api/admins/${id}`);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admins"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-audit-logs"] });
    },
  });
}

export function useChangeAdminRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: RoleChangePayload }) => {
      const res = await apiClient.put(`/api/admins/${id}/role`, data);
      return res.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admins"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-audit-logs"] });
    },
  });
}

export function useResetAdminPassword() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: PasswordResetPayload }) => {
      const res = await apiClient.post(`/api/admins/${id}/reset-password`, data);
      return res.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-audit-logs"] });
    },
  });
}

export function useAdminAuditLogs(params: { page: number; size?: number }) {
  const qs = new URLSearchParams({ page: String(params.page), size: String(params.size ?? 20) });
  return useQuery({
    queryKey: queryKeys.adminAuditLogs(params as Record<string, unknown>),
    queryFn: async () => {
      const res = await apiClient.get(`/api/admins/audit-logs?${qs.toString()}`);
      return res.data;
    },
  });
}
