"use client";

import { useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib/query-keys";
import { useAuthStore } from "@/stores/auth-store";
import type { UserInfo } from "@/lib/auth-api";

interface UseAuthReturn {
  user: UserInfo | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  refresh: () => Promise<void>;
}

export function useAuth(): UseAuthReturn {
  const { user, status } = useAuthStore();
  const queryClient = useQueryClient();

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.profile() });
  };

  return {
    user,
    isLoading: status === "loading",
    isAuthenticated: status === "authenticated",
    refresh,
  };
}
