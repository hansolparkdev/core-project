import { cookies } from "next/headers";
import { type NextRequest } from "next/server";

const BACKEND = process.env.BACKEND_URL ?? "http://localhost:8000";

async function getToken(): Promise<string | null> {
  const store = await cookies();
  return store.get("access_token")?.value ?? null;
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ adminId: string }> }
): Promise<Response> {
  const token = await getToken();
  if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { adminId } = await params;
  const res = await fetch(`${BACKEND}/api/v1/admins/${adminId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data: unknown = await res.json();
  return Response.json(data, { status: res.status });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ adminId: string }> }
): Promise<Response> {
  const token = await getToken();
  if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { adminId } = await params;
  const body: unknown = await request.json();
  const res = await fetch(`${BACKEND}/api/v1/admins/${adminId}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data: unknown = await res.json();
  return Response.json(data, { status: res.status });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ adminId: string }> }
): Promise<Response> {
  const token = await getToken();
  if (!token) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { adminId } = await params;
  try {
    const res = await fetch(`${BACKEND}/api/v1/admins/${adminId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 204) return new Response(null, { status: 204 });
    const data: unknown = await res.json();
    return Response.json(data, { status: res.status });
  } catch (e) {
    console.error("[DELETE /api/admins/:id]", e);
    return Response.json({ error: String(e) }, { status: 500 });
  }
}
