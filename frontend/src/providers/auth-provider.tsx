"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";

import { apiClient } from "@/lib/axios";
import { type UserInfo } from "@/lib/auth-api";
import { queryKeys } from "@/lib/query-keys";
import { useAuthStore } from "@/stores/auth-store";

async function fetchMe(): Promise<UserInfo> {
  const res = await apiClient.get<UserInfo>("/api/auth/me");
  return res.data;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setUser, setUnauthenticated } = useAuthStore();

  const { data, status } = useQuery({
    queryKey: queryKeys.profile(),
    queryFn: fetchMe,
    retry: false,
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (status === "success" && data) {
      setUser(data);
    } else if (status === "error") {
      setUnauthenticated();
    }
  }, [status, data, setUser, setUnauthenticated]);

  return <>{children}</>;
}

export function useAuthContext() {
  const { user, status } = useAuthStore();
  return { user, status };
}
