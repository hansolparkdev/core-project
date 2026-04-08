import { cookies } from "next/headers";

import { createMenu, getMenuTree } from "@/lib/menu-api";
import type { MenuCreatePayload } from "@/lib/menu-api";

async function getToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get("access_token")?.value ?? null;
}

export async function GET(): Promise<Response> {
  const token = await getToken();
  if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const data = await getMenuTree(token);
    return Response.json(data);
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
}

export async function POST(request: Request): Promise<Response> {
  const token = await getToken();
  if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = (await request.json()) as MenuCreatePayload;
    const data = await createMenu(token, body);
    return Response.json(data, { status: 201 });
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
}
