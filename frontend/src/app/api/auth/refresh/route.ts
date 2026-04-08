import { cookies } from "next/headers";
import { type NextRequest } from "next/server";

import { refreshTokens } from "@/lib/keycloak";
import { setTokens } from "@/lib/tokens";

export async function POST(_request: NextRequest): Promise<Response> {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get("refresh_token")?.value;

  if (!refreshToken) {
    return Response.json({ error: "No refresh token" }, { status: 401 });
  }

  try {
    const tokens = await refreshTokens(refreshToken);
    await setTokens(tokens.access_token, tokens.refresh_token, tokens.expires_in);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Refresh failed" }, { status: 401 });
  }
}
