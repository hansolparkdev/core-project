"use server";

import { cookies } from "next/headers";

const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";

const BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export async function getAccessToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(ACCESS_TOKEN_KEY)?.value;
}

export async function getRefreshToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(REFRESH_TOKEN_KEY)?.value;
}

export async function setTokens(
  accessToken: string,
  refreshToken: string,
  expiresIn: number
): Promise<void> {
  const store = await cookies();
  store.set(ACCESS_TOKEN_KEY, accessToken, {
    ...BASE_COOKIE_OPTIONS,
    maxAge: expiresIn,
  });
  store.set(REFRESH_TOKEN_KEY, refreshToken, {
    ...BASE_COOKIE_OPTIONS,
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearTokens(): Promise<void> {
  const store = await cookies();
  store.delete(ACCESS_TOKEN_KEY);
  store.delete(REFRESH_TOKEN_KEY);
}
