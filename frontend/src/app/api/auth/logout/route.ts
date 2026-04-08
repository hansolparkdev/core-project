import { cookies } from "next/headers";

import { fetchLogoutUrl } from "@/lib/auth-api";
import { clearTokens } from "@/lib/tokens";

export async function POST(request: Request): Promise<Response> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")?.value;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const redirectUri = `${appUrl}/login`;

  let logoutUrl: string | undefined;

  if (accessToken) {
    try {
      const result = await fetchLogoutUrl(accessToken, redirectUri);
      logoutUrl = result.logout_url;
    } catch {
      logoutUrl = undefined;
    }
  }

  await clearTokens();

  return Response.json({ logout_url: logoutUrl ?? redirectUri });
}
