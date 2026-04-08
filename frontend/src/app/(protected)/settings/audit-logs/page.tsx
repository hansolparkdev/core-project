"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { AuditLogTable } from "@/components/system-settings/audit-log-table";
import { type AuditLogListResponse } from "@/lib/audit-logs-api";

export default function AuditLogsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const page = Number(searchParams.get("page") ?? "1");
  const search = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? "";
  const dateFrom = searchParams.get("date_from") ?? "";
  const dateTo = searchParams.get("date_to") ?? "";

  const [data, setData] = useState<AuditLogListResponse>({
    items: [],
    total: 0,
    page: 1,
    size: 20,
  });
  const [isLoading, setIsLoading] = useState(true);

  const updateParams = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([k, v]) => {
        if (v) {
          params.set(k, v);
        } else {
          params.delete(k);
        }
      });
      if (!updates.page) params.set("page", "1");
      router.push(`?${params.toString()}`);
    },
    [router, searchParams]
  );

  useEffect(() => {
    const params = new URLSearchParams();
    if (page) params.set("page", String(page));
    if (search) params.set("search", search);
    if (category) params.set("category", category);
    if (dateFrom) params.set("date_from", dateFrom);
    if (dateTo) params.set("date_to", dateTo);

    let cancelled = false;
    (async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/audit-logs?${params.toString()}`);
        if (!res.ok) throw new Error("Fetch failed");
        const json = (await res.json()) as AuditLogListResponse;
        if (!cancelled) setData(json);
      } catch {
        // ignore
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [page, search, category, dateFrom, dateTo]);

  return (
    <div className="mx-auto max-w-6xl p-8">
      <h1 className="mb-6 text-2xl font-semibold text-gray-900">감사 로그</h1>
      {isLoading ? (
        <div className="text-sm text-gray-500">불러오는 중...</div>
      ) : (
        <AuditLogTable
          logs={data.items}
          total={data.total}
          page={data.page}
          size={data.size}
          search={search}
          category={category}
          dateFrom={dateFrom}
          dateTo={dateTo}
          onSearchChange={(v) => updateParams({ search: v })}
          onCategoryChange={(v) => updateParams({ category: v })}
          onDateFromChange={(v) => updateParams({ date_from: v })}
          onDateToChange={(v) => updateParams({ date_to: v })}
          onPageChange={(p) => updateParams({ page: String(p) })}
        />
      )}
    </div>
  );
}
