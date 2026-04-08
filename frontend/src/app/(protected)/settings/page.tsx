"use client";

import { useCallback, useEffect, useState } from "react";

import { SettingsForm } from "@/components/system-settings/settings-form";
import { type SystemSetting, type SystemSettingBatchResponse } from "@/lib/system-settings-api";

export default function SettingsPage() {
  const [settings, setSettings] = useState<SystemSetting[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/settings");
      if (!res.ok) return;
      const data = (await res.json()) as { items: SystemSetting[] };
      setSettings(data.items);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  async function handleSave(changed: { key: string; value: string }[]) {
    setIsSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: changed }),
      });
      if (!res.ok) throw new Error("Save failed");
      const result = (await res.json()) as SystemSettingBatchResponse;
      setSettings((prev) =>
        prev.map((s) => result.items.find((i) => i.key === s.key) ?? s)
      );
      setToast("설정이 저장되었습니다.");
    } catch {
      setToast("저장에 실패했습니다.");
    } finally {
      setIsSaving(false);
      setTimeout(() => setToast(null), 3000);
    }
  }

  if (isLoading) {
    return <div className="p-8 text-sm text-gray-500">불러오는 중...</div>;
  }

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">시스템 설정</h1>
      {toast && (
        <div className="mb-4 rounded-md bg-blue-50 px-4 py-3 text-sm text-blue-700">
          {toast}
        </div>
      )}
      <SettingsForm settings={settings} onSave={handleSave} isSaving={isSaving} />
    </div>
  );
}
