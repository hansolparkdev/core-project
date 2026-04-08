import { cookies } from "next/headers";

import { deleteMenu, updateMenu } from "@/lib/menu-api";
import type { MenuUpdatePayload } from "@/lib/menu-api";

interface RouteParams {
  params: Promise<{ menuId: string }>;
}

async function getToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get("access_token")?.value ?? null;
}

export async function PATCH(request: Request, { params }: RouteParams): Promise<Response> {
  const token = await getToken();
  if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { menuId } = await params;
  try {
    const body = (await request.json()) as MenuUpdatePayload;
    const data = await updateMenu(token, menuId, body);
    return Response.json(data);
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: RouteParams): Promise<Response> {
  const token = await getToken();
  if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { menuId } = await params;
  try {
    await deleteMenu(token, menuId);
    return new Response(null, { status: 204 });
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
}
