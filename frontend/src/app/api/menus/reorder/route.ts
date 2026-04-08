import { cookies } from "next/headers";

import { reorderMenus } from "@/lib/menu-api";

interface ReorderBody {
  parent_id: string | null;
  items: { id: string; sort_order: number }[];
}

export async function PATCH(request: Request): Promise<Response> {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;
  if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = (await request.json()) as ReorderBody;
    const data = await reorderMenus(token, body.parent_id, body.items);
    return Response.json(data);
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
}
