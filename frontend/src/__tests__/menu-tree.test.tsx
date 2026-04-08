import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { MenuTree } from "@/components/menu/menu-tree";

describe("MenuTree", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("shows loading state initially", () => {
    global.fetch = vi.fn(() => new Promise(() => {})) as unknown as typeof fetch;

    render(<MenuTree />);
    expect(screen.getByText("로딩 중...")).toBeDefined();
  });

  it("renders menu items after loading", async () => {
    const mockData = {
      items: [
        {
          id: "menu-1",
          parent_id: null,
          name: "대시보드",
          path: "/dashboard",
          icon: null,
          sort_order: 1,
          is_active: true,
          roles: ["super-admin"],
          children: [],
        },
      ],
    };

    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => mockData,
    }) as unknown as typeof fetch;

    render(<MenuTree />);

    await waitFor(() => {
      expect(screen.getByText("대시보드")).toBeDefined();
    });
  });

  it("renders the add button", async () => {
    const mockData = { items: [] };

    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => mockData,
    }) as unknown as typeof fetch;

    render(<MenuTree />);

    await waitFor(() => {
      expect(screen.getByText("메뉴 추가")).toBeDefined();
    });
  });

  it("opens form sheet when add button is clicked", async () => {
    const mockData = { items: [] };

    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => mockData,
    }) as unknown as typeof fetch;

    render(<MenuTree />);

    await waitFor(() => {
      screen.getByText("메뉴 추가");
    });

    fireEvent.click(screen.getByText("메뉴 추가"));
    expect(screen.getByText("메뉴 추가", { selector: "h2" })).toBeDefined();
  });

  it("shows inactive menu with opacity class", async () => {
    const mockData = {
      items: [
        {
          id: "menu-1",
          parent_id: null,
          name: "비활성 메뉴",
          path: "/inactive",
          icon: null,
          sort_order: 1,
          is_active: false,
          roles: [],
          children: [],
        },
      ],
    };

    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => mockData,
    }) as unknown as typeof fetch;

    render(<MenuTree />);

    await waitFor(() => {
      const name = screen.getByText("비활성 메뉴");
      const wrapper = name.closest("div");
      expect(wrapper?.className).toContain("opacity-50");
    });
  });

  it("shows error state on fetch failure", async () => {
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: false,
      status: 500,
    }) as unknown as typeof fetch;

    render(<MenuTree />);

    await waitFor(() => {
      expect(screen.getByText(/Error: 500/)).toBeDefined();
    });
  });
});
