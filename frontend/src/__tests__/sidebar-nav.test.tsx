import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { SidebarNav } from "@/components/menu/sidebar-nav";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    className,
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => (
    <a href={href} className={className}>
      {children}
    </a>
  ),
}));

describe("SidebarNav", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("shows loading state initially", () => {
    global.fetch = vi.fn(() => new Promise(() => {})) as unknown as typeof fetch;

    render(<SidebarNav />);
    expect(screen.getByText("메뉴 로딩 중...")).toBeDefined();
  });

  it("renders menu items after loading", async () => {
    const mockData = {
      items: [
        {
          id: "menu-1",
          name: "대시보드",
          path: "/dashboard",
          icon: null,
          children: [],
        },
      ],
    };

    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => mockData,
    }) as unknown as typeof fetch;

    render(<SidebarNav />);

    await waitFor(() => {
      expect(screen.getByText("대시보드")).toBeDefined();
    });
  });

  it("highlights active menu item", async () => {
    const mockData = {
      items: [
        {
          id: "menu-1",
          name: "대시보드",
          path: "/dashboard",
          icon: null,
          children: [],
        },
      ],
    };

    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => mockData,
    }) as unknown as typeof fetch;

    render(<SidebarNav />);

    await waitFor(() => {
      const link = screen.getByText("대시보드").closest("a");
      expect(link?.className).toContain("bg-primary");
    });
  });

  it("renders nested children menu items", async () => {
    const mockData = {
      items: [
        {
          id: "menu-1",
          name: "대시보드",
          path: "/dashboard",
          icon: null,
          children: [
            {
              id: "menu-2",
              name: "통계",
              path: "/dashboard/stats",
              icon: null,
              children: [],
            },
          ],
        },
      ],
    };

    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => mockData,
    }) as unknown as typeof fetch;

    render(<SidebarNav />);

    await waitFor(() => {
      expect(screen.getByText("통계")).toBeDefined();
    });
  });
});
