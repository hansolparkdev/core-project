import { cookies } from "next/headers";
import { type NextRequest } from "next/server";

const BACKEND = process.env.BACKEND_URL ?? "http://localhost:8000";

async function getToken(): Promise<string | null> {
  const store = await cookies();
  return store.get("access_token")?.value ?? null;
}

export async function GET(): Promise<Response> {
  const token = await getToken();
  if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const res = await fetch(`${BACKEND}/api/v1/profile/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data: unknown = await res.json();
  return Response.json(data, { status: res.status });
}

export async function PUT(request: NextRequest): Promise<Response> {
  const token = await getToken();
  if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body: unknown = await request.json();
  const res = await fetch(`${BACKEND}/api/v1/profile/me`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data: unknown = await res.json();
  return Response.json(data, { status: res.status });
}
