"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/axios";
import { queryKeys } from "@/lib/query-keys";
import type { MenuCreatePayload, MenuTreeItem, MenuUpdatePayload } from "@/lib/menu-api";

export function useMenuTree() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: queryKeys.menuTree(),
    queryFn: async () => {
      const res = await apiClient.get<{ items: MenuTreeItem[] }>("/api/menus");
      return res.data.items;
    },
  });

  const refetch = async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.menuTree() });
  };

  return {
    items: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error ? String(query.error) : null,
    refetch,
  };
}

export function useCreateMenu() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: MenuCreatePayload) => {
      const res = await apiClient.post("/api/menus", data);
      return res.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.menuTree() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.myMenus() });
    },
  });
}

export function useUpdateMenu() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: MenuUpdatePayload }) => {
      const res = await apiClient.patch(`/api/menus/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.menuTree() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.myMenus() });
    },
  });
}

export function useDeleteMenu() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/api/menus/${id}`);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.menuTree() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.myMenus() });
    },
  });
}

export function useReorderMenus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      parent_id: string | null;
      items: { id: string; sort_order: number }[];
    }) => {
      const res = await apiClient.patch("/api/menus/reorder", payload);
      return res.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.menuTree() });
      void queryClient.invalidateQueries({ queryKey: queryKeys.myMenus() });
    },
  });
}
