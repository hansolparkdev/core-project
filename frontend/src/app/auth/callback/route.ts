import { type NextRequest, NextResponse } from "next/server";

import { exchangeCodeForTokens } from "@/lib/keycloak";
import { setTokens } from "@/lib/tokens";
import { recordLoginHistory } from "@/lib/auth-api";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const error = searchParams.get("error");

  if (error || !code) {
    return NextResponse.redirect(new URL("/login?error=auth_failed", request.url));
  }

  try {
    const tokens = await exchangeCodeForTokens(code);
    await setTokens(tokens.access_token, tokens.refresh_token, tokens.expires_in);

    const ipAddress = request.headers.get("x-forwarded-for") ?? "unknown";
    const userAgent = request.headers.get("user-agent") ?? "";

    await recordLoginHistory(tokens.access_token, ipAddress, userAgent).catch(() => undefined);

    return NextResponse.redirect(new URL("/", request.url));
  } catch (e) {
    console.error("[callback] token exchange failed:", e);
    return NextResponse.redirect(new URL("/login?error=token_exchange_failed", request.url));
  }
}
