import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { SettingsForm } from "@/components/system-settings/settings-form";
import { type SystemSetting } from "@/lib/system-settings-api";

const mockSettings: SystemSetting[] = [
  {
    key: "site_name",
    value: "Core Admin",
    description: "서비스 이름",
    updated_at: "2026-04-07T09:00:00Z",
    updated_by: null,
  },
  {
    key: "default_language",
    value: "ko",
    description: "기본 언어",
    updated_at: "2026-04-07T09:00:00Z",
    updated_by: null,
  },
];

describe("SettingsForm", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("renders all setting fields", () => {
    const onSave = vi.fn();
    render(<SettingsForm settings={mockSettings} onSave={onSave} isSaving={false} />);

    expect(screen.getByLabelText("서비스 이름")).toBeTruthy();
    expect(screen.getByLabelText("기본 언어")).toBeTruthy();
  });

  it("save button is disabled when no changes", () => {
    const onSave = vi.fn();
    render(<SettingsForm settings={mockSettings} onSave={onSave} isSaving={false} />);

    const saveButton = screen.getByRole("button", { name: "저장" });
    expect(saveButton).toHaveProperty("disabled", true);
  });

  it("save button is enabled after a change", () => {
    const onSave = vi.fn();
    render(<SettingsForm settings={mockSettings} onSave={onSave} isSaving={false} />);

    const input = screen.getByLabelText("서비스 이름") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "New Name" } });

    const saveButton = screen.getByRole("button", { name: "저장" });
    expect(saveButton).toHaveProperty("disabled", false);
  });

  it("calls onSave with only changed fields", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(<SettingsForm settings={mockSettings} onSave={onSave} isSaving={false} />);

    const input = screen.getByLabelText("서비스 이름") as HTMLInputElement;
    fireEvent.change(input, { target: { value: "Changed Name" } });

    fireEvent.click(screen.getByRole("button", { name: "저장" }));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith([
        { key: "site_name", value: "Changed Name" },
      ]);
    });
  });

  it("shows saving state when isSaving is true", () => {
    const onSave = vi.fn();
    render(<SettingsForm settings={mockSettings} onSave={onSave} isSaving={true} />);

    expect(screen.getByRole("button", { name: "저장 중..." })).toBeTruthy();
  });
});
