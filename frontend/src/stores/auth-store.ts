import { create } from "zustand";

import { type UserInfo } from "@/lib/auth-api";

interface AuthState {
  user: UserInfo | null;
  status: "loading" | "authenticated" | "unauthenticated";
  setUser: (user: UserInfo) => void;
  setUnauthenticated: () => void;
  setLoading: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: "loading",
  setUser: (user) => set({ user, status: "authenticated" }),
  setUnauthenticated: () => set({ user: null, status: "unauthenticated" }),
  setLoading: () => set({ status: "loading" }),
}));
