import { describe, it, expect } from "vitest";
import { NextRequest, NextResponse } from "next/server";

import { proxy, config } from "@/proxy";

function makeRequest(pathname: string, cookies: Record<string, string> = {}): NextRequest {
  const url = `http://localhost:3000${pathname}`;
  const req = new NextRequest(url);
  for (const [name, value] of Object.entries(cookies)) {
    req.cookies.set(name, value);
  }
  return req;
}

describe("proxy", () => {
  it("allows public paths without token", () => {
    const req = makeRequest("/login");
    const res = proxy(req);
    expect(res.status).not.toBe(307);
    expect(res.status).not.toBe(302);
  });

  it("allows auth callback without token", () => {
    const req = makeRequest("/auth/callback");
    const res = proxy(req);
    expect(res.status).not.toBe(307);
  });

  it("redirects to /login when no token on protected route", () => {
    const req = makeRequest("/dashboard");
    const res = proxy(req);
    expect(res.status).toBe(307);
    const location = res.headers.get("location");
    expect(location).toContain("/login");
  });

  it("allows access to protected route when token present", () => {
    const req = makeRequest("/dashboard", { access_token: "valid-token" });
    const res = proxy(req);
    expect(res.status).not.toBe(307);
  });

  it("does not redirect static paths", () => {
    const req = makeRequest("/_next/static/chunk.js");
    const res = proxy(req);
    expect(res.status).not.toBe(307);
  });

  it("does not redirect API paths", () => {
    const req = makeRequest("/api/auth/me");
    const res = proxy(req);
    expect(res.status).not.toBe(307);
  });
});

describe("proxy config matcher", () => {
  it("exports a config with a matcher", () => {
    expect(config).toBeDefined();
    expect(Array.isArray(config.matcher)).toBe(true);
    expect(config.matcher.length).toBeGreaterThan(0);
  });
});
