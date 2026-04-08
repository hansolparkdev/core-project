import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { AuditLogTable } from "@/components/system-settings/audit-log-table";
import { type AuditLog } from "@/lib/audit-logs-api";

const mockLogs: AuditLog[] = [
  {
    id: "uuid-1",
    category: "login",
    action: "login_success",
    actor_id: "actor-1",
    actor_email: "admin@example.com",
    target_type: "admin_user",
    target_id: "target-1",
    description: "로그인 성공",
    extra: { ip_address: "127.0.0.1" },
    created_at: "2026-04-07T09:00:00Z",
  },
];

const defaultProps = {
  logs: mockLogs,
  total: 1,
  page: 1,
  size: 20,
  search: "",
  category: "",
  dateFrom: "",
  dateTo: "",
  onSearchChange: vi.fn(),
  onCategoryChange: vi.fn(),
  onDateFromChange: vi.fn(),
  onDateToChange: vi.fn(),
  onPageChange: vi.fn(),
};

describe("AuditLogTable", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("renders table with log rows", () => {
    render(<AuditLogTable {...defaultProps} />);

    expect(screen.getByText("admin@example.com")).toBeTruthy();
    expect(screen.getByText("login_success")).toBeTruthy();
    expect(screen.getByText("로그인 성공")).toBeTruthy();
  });

  it("shows empty state when no logs", () => {
    render(<AuditLogTable {...defaultProps} logs={[]} total={0} />);

    expect(screen.getByText("데이터가 없습니다")).toBeTruthy();
  });

  it("calls onSearchChange when search input changes", () => {
    const onSearchChange = vi.fn();
    render(<AuditLogTable {...defaultProps} onSearchChange={onSearchChange} />);

    const input = screen.getByPlaceholderText("관리자 이메일 또는 설명 검색");
    fireEvent.change(input, { target: { value: "admin" } });

    expect(onSearchChange).toHaveBeenCalledWith("admin");
  });

  it("calls onCategoryChange when category select changes", () => {
    const onCategoryChange = vi.fn();
    render(<AuditLogTable {...defaultProps} onCategoryChange={onCategoryChange} />);

    const select = screen.getAllByRole("combobox")[0];
    fireEvent.change(select, { target: { value: "login" } });

    expect(onCategoryChange).toHaveBeenCalledWith("login");
  });

  it("disables previous button on page 1", () => {
    render(<AuditLogTable {...defaultProps} />);

    const prevButton = screen.getByRole("button", { name: "이전" });
    expect(prevButton).toHaveProperty("disabled", true);
  });

  it("calls onPageChange when next button clicked", () => {
    const onPageChange = vi.fn();
    render(
      <AuditLogTable {...defaultProps} total={40} page={1} size={20} onPageChange={onPageChange} />
    );

    const nextButton = screen.getByRole("button", { name: "다음" });
    fireEvent.click(nextButton);

    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});
