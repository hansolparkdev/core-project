import { cookies } from "next/headers";

import { getMenuRoles, setMenuRoles } from "@/lib/menu-api";

interface RouteParams {
  params: Promise<{ menuId: string }>;
}

async function getToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get("access_token")?.value ?? null;
}

export async function GET(_request: Request, { params }: RouteParams): Promise<Response> {
  const token = await getToken();
  if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { menuId } = await params;
  try {
    const data = await getMenuRoles(token, menuId);
    return Response.json(data);
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: RouteParams): Promise<Response> {
  const token = await getToken();
  if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { menuId } = await params;
  try {
    const body = (await request.json()) as { roles: string[] };
    const data = await setMenuRoles(token, menuId, body.roles);
    return Response.json(data);
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
}
