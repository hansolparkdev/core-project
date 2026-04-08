import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { AuthProvider, useAuthContext } from "@/providers/auth-provider";

function TestConsumer() {
  const { user, status } = useAuthContext();
  return (
    <div>
      <span data-testid="status">{status}</span>
      <span data-testid="email">{user?.email ?? "none"}</span>
    </div>
  );
}

describe("AuthProvider", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("starts in loading state", () => {
    global.fetch = vi.fn(() => new Promise(() => {})) as unknown as typeof fetch;

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    expect(screen.getByTestId("status").textContent).toBe("loading");
  });

  it("transitions to authenticated when /api/auth/me succeeds", async () => {
    const mockUser = {
      id: "uuid-1",
      keycloak_sub: "sub-1",
      email: "admin@example.com",
      name: "Admin",
      role: "admin",
      status: "active",
      last_login_at: null,
    };

    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => mockUser,
    });

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("status").textContent).toBe("authenticated");
    });
    expect(screen.getByTestId("email").textContent).toBe("admin@example.com");
  });

  it("transitions to unauthenticated when /api/auth/me fails", async () => {
    global.fetch = vi.fn().mockResolvedValueOnce({ ok: false });

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("status").textContent).toBe("unauthenticated");
    });
    expect(screen.getByTestId("email").textContent).toBe("none");
  });

  it("throws when useAuthContext is used outside AuthProvider", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<TestConsumer />)).toThrow(
      "useAuthContext must be used inside AuthProvider"
    );
    consoleError.mockRestore();
  });
});
