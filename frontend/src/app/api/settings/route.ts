import { cookies } from "next/headers";

import { batchUpdateSettings, getSettings } from "@/lib/system-settings-api";

export async function GET(): Promise<Response> {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  if (!token) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = await getSettings(token);
    return Response.json(data);
  } catch {
    return Response.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

export async function PATCH(request: Request): Promise<Response> {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  if (!token) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { settings: { key: string; value: string }[] };
    const data = await batchUpdateSettings(token, body.settings);
    return Response.json(data);
  } catch {
    return Response.json({ error: "Failed to update settings" }, { status: 500 });
  }
}
