import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { AdminTable } from "@/components/admin/admin-table";
import { type AdminUser } from "@/lib/admin-api";

const makeAdmin = (overrides: Partial<AdminUser> = {}): AdminUser => ({
  id: "admin-1",
  keycloak_sub: "kc-sub-1",
  email: "admin@example.com",
  name: "홍길동",
  role: "admin",
  status: "active",
  last_login_at: null,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
  ...overrides,
});

const defaultProps = {
  items: [makeAdmin()],
  total: 1,
  page: 1,
  size: 20,
  isSuperAdmin: true,
  onEdit: vi.fn(),
  onDelete: vi.fn(),
  onRoleChange: vi.fn(),
  onResetPassword: vi.fn(),
  onPageChange: vi.fn(),
};

describe("AdminTable", () => {
  it("renders admin rows", () => {
    render(<AdminTable {...defaultProps} />);
    expect(screen.getByText("홍길동")).toBeTruthy();
    expect(screen.getByText("admin@example.com")).toBeTruthy();
  });

  it("shows empty message when no items", () => {
    render(<AdminTable {...defaultProps} items={[]} total={0} />);
    expect(screen.getByText("관리자가 없습니다.")).toBeTruthy();
  });

  it("hides action column for non-super-admin", () => {
    render(<AdminTable {...defaultProps} isSuperAdmin={false} />);
    expect(screen.queryByText("수정")).toBeNull();
    expect(screen.queryByText("삭제")).toBeNull();
  });

  it("shows action buttons for super-admin", () => {
    render(<AdminTable {...defaultProps} />);
    expect(screen.getByText("수정")).toBeTruthy();
    expect(screen.getByText("삭제")).toBeTruthy();
    expect(screen.getAllByText("역할").length).toBeGreaterThan(0);
    expect(screen.getByText("비번초기화")).toBeTruthy();
  });

  it("calls onEdit when 수정 is clicked", () => {
    const onEdit = vi.fn();
    render(<AdminTable {...defaultProps} onEdit={onEdit} />);
    fireEvent.click(screen.getByText("수정"));
    expect(onEdit).toHaveBeenCalledWith(defaultProps.items[0]);
  });

  it("calls onDelete when 삭제 is clicked", () => {
    const onDelete = vi.fn();
    render(<AdminTable {...defaultProps} onDelete={onDelete} />);
    fireEvent.click(screen.getByText("삭제"));
    expect(onDelete).toHaveBeenCalledWith(defaultProps.items[0]);
  });

  it("renders active status badge", () => {
    render(<AdminTable {...defaultProps} />);
    expect(screen.getByText("활성")).toBeTruthy();
  });

  it("renders inactive status badge", () => {
    render(<AdminTable {...defaultProps} items={[makeAdmin({ status: "inactive" })]} />);
    expect(screen.getByText("비활성")).toBeTruthy();
  });

  it("renders pagination when totalPages > 1", () => {
    render(<AdminTable {...defaultProps} total={40} size={20} />);
    expect(screen.getByText("2")).toBeTruthy();
  });

  it("calls onPageChange when page button is clicked", () => {
    const onPageChange = vi.fn();
    render(<AdminTable {...defaultProps} total={40} size={20} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByText("2"));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});
