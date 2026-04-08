"use client";

import { useState } from "react";

import { type SystemSetting } from "@/lib/system-settings-api";
import { SettingField } from "./setting-field";

const FIELD_CONFIG: Record<
  string,
  { label: string; type?: "text" | "select"; options?: { label: string; value: string }[] }
> = {
  site_name: { label: "서비스 이름" },
  site_logo_url: { label: "로고 URL" },
  default_language: {
    label: "기본 언어",
    type: "select",
    options: [
      { label: "한국어", value: "ko" },
      { label: "English", value: "en" },
    ],
  },
  timezone: {
    label: "타임존",
    type: "select",
    options: [
      { label: "Asia/Seoul", value: "Asia/Seoul" },
      { label: "UTC", value: "UTC" },
    ],
  },
};

interface SettingsFormProps {
  settings: SystemSetting[];
  onSave: (changed: { key: string; value: string }[]) => Promise<void>;
  isSaving: boolean;
}

export function SettingsForm({ settings, onSave, isSaving }: SettingsFormProps) {
  const initial = Object.fromEntries(settings.map((s) => [s.key, s.value]));
  const [values, setValues] = useState<Record<string, string>>(initial);

  const changed = settings
    .filter((s) => values[s.key] !== initial[s.key])
    .map((s) => ({ key: s.key, value: values[s.key] }));

  function handleChange(key: string, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (changed.length === 0) return;
    await onSave(changed);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {settings.map((setting) => {
        const config = FIELD_CONFIG[setting.key] ?? { label: setting.key };
        return (
          <SettingField
            key={setting.key}
            label={config.label}
            description={setting.description}
            fieldKey={setting.key}
            value={values[setting.key] ?? ""}
            onChange={handleChange}
            type={config.type}
            options={config.options}
          />
        );
      })}
      <div className="pt-2">
        <button
          type="submit"
          disabled={changed.length === 0 || isSaving}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSaving ? "저장 중..." : "저장"}
        </button>
      </div>
    </form>
  );
}
