import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ProfileForm } from "@/components/admin/profile-form";
import { type AdminUser } from "@/lib/admin-api";

const mockProfile: AdminUser = {
  id: "user-1",
  keycloak_sub: "kc-sub-1",
  email: "admin@example.com",
  name: "홍길동",
  role: "admin",
  status: "active",
  last_login_at: "2026-04-07T09:00:00Z",
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-04-07T09:00:00Z",
};

describe("ProfileForm", () => {
  it("renders profile fields with initial values", () => {
    render(
      <ProfileForm profile={mockProfile} isSaving={false} error={null} onSave={vi.fn()} />
    );
    const nameInput = screen.getByLabelText("이름") as HTMLInputElement;
    const emailInput = screen.getByLabelText("이메일") as HTMLInputElement;
    expect(nameInput.value).toBe("홍길동");
    expect(emailInput.value).toBe("admin@example.com");
  });

  it("shows role and status as read-only text", () => {
    render(
      <ProfileForm profile={mockProfile} isSaving={false} error={null} onSave={vi.fn()} />
    );
    expect(screen.getByText("관리자")).toBeTruthy();
    expect(screen.getByText("활성")).toBeTruthy();
    expect(screen.getAllByText("(변경 불가)")).toHaveLength(2);
  });

  it("calls onSave with updated values on submit", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(
      <ProfileForm profile={mockProfile} isSaving={false} error={null} onSave={onSave} />
    );

    const nameInput = screen.getByLabelText("이름") as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: "김관리" } });
    fireEvent.click(screen.getByRole("button", { name: "저장" }));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith({ name: "김관리", email: "admin@example.com" });
    });
  });

  it("shows saving state when isSaving is true", () => {
    render(
      <ProfileForm profile={mockProfile} isSaving={true} error={null} onSave={vi.fn()} />
    );
    expect(screen.getByRole("button", { name: "저장 중..." })).toBeTruthy();
  });

  it("save button is disabled when isSaving", () => {
    render(
      <ProfileForm profile={mockProfile} isSaving={true} error={null} onSave={vi.fn()} />
    );
    const btn = screen.getByRole("button", { name: "저장 중..." }) as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
  });

  it("shows error message when error is set", () => {
    render(
      <ProfileForm
        profile={mockProfile}
        isSaving={false}
        error="이메일이 중복됩니다."
        onSave={vi.fn()}
      />
    );
    expect(screen.getByText("이메일이 중복됩니다.")).toBeTruthy();
  });

  it("renders last login date", () => {
    render(
      <ProfileForm profile={mockProfile} isSaving={false} error={null} onSave={vi.fn()} />
    );
    expect(screen.getByText("마지막 로그인")).toBeTruthy();
  });
});
