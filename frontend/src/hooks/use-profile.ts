"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/axios";
import { queryKeys } from "@/lib/query-keys";
import type { AdminUser } from "@/lib/admin-api";

export function useProfile() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: queryKeys.profile(),
    queryFn: async () => {
      const res = await apiClient.get<AdminUser>("/api/profile/me");
      return res.data;
    },
    staleTime: 1000 * 60 * 5,
  });

  const mutation = useMutation({
    mutationFn: async (data: { name?: string; email?: string }) => {
      const res = await apiClient.put<AdminUser>("/api/profile/me", data);
      return res.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.profile() });
    },
  });

  return {
    profile: query.data ?? null,
    isLoading: query.isLoading,
    isSaving: mutation.isPending,
    error: query.error ? String(query.error) : (mutation.error ? String(mutation.error) : null),
    save: async (data: { name?: string; email?: string }) => { await mutation.mutateAsync(data); },
    refresh: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.profile() });
    },
  };
}
