import { cookies } from "next/headers";

import { fetchMe } from "@/lib/auth-api";

export async function GET(): Promise<Response> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")?.value;

  if (!accessToken) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const user = await fetchMe(accessToken);
    return Response.json(user);
  } catch {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
}
