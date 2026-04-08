import { cookies } from "next/headers";

import { getMyMenus } from "@/lib/menu-api";

export async function GET(): Promise<Response> {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const data = await getMyMenus(token);
    return Response.json(data);
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
}
