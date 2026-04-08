"use client";

import { useQuery } from "@tanstack/react-query";

import { apiClient } from "@/lib/axios";
import { queryKeys } from "@/lib/query-keys";
import type { MyMenuTreeItem } from "@/lib/menu-api";

export function useMyMenus() {
  const query = useQuery({
    queryKey: queryKeys.myMenus(),
    queryFn: async () => {
      const res = await apiClient.get<{ items: MyMenuTreeItem[] }>("/api/menus/me");
      return res.data.items;
    },
  });

  return {
    items: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error ? String(query.error) : null,
    refetch: query.refetch,
  };
}
