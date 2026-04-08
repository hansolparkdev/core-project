"use client";

import { useState } from "react";

import { MenuRoleEditor } from "./menu-role-editor";
import type { MenuCreatePayload, MenuTreeItem, MenuUpdatePayload } from "@/lib/menu-api";

interface MenuFormSheetProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: MenuCreatePayload | MenuUpdatePayload) => Promise<void>;
  initialData?: MenuTreeItem | null;
  allMenus: MenuTreeItem[];
}

export function MenuFormSheet({
  open,
  onClose,
  onSubmit,
  initialData,
  allMenus,
}: MenuFormSheetProps) {
  const [name, setName] = useState(initialData?.name ?? "");
  const [path, setPath] = useState(initialData?.path ?? "");
  const [icon, setIcon] = useState(initialData?.icon ?? "");
  const [parentId, setParentId] = useState<string>(initialData?.parent_id ?? "");
  const [sortOrder, setSortOrder] = useState(initialData?.sort_order ?? 0);
  const [isActive, setIsActive] = useState(initialData?.is_active ?? true);
  const [roles, setRoles] = useState<string[]>(initialData?.roles ?? []);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit({
        name,
        path,
        icon: icon || null,
        parent_id: parentId || null,
        sort_order: sortOrder,
        is_active: isActive,
        roles,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  }

  const flatMenus = flattenTree(allMenus);

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/40" onClick={onClose} />
      <aside className="w-96 bg-background border-l shadow-xl overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">
            {initialData ? "메뉴 수정" : "메뉴 추가"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
            aria-label="닫기"
          >
            ✕
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">메뉴 이름</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">경로 (URL)</label>
            <input
              required
              value={path}
              onChange={(e) => setPath(e.target.value)}
              className="w-full rounded-md border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">아이콘</label>
            <input
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
              className="w-full rounded-md border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">부모 메뉴</label>
            <select
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              className="w-full rounded-md border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">없음 (최상위)</option>
              {flatMenus.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">정렬 순서</label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
              className="w-full rounded-md border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium">활성화</label>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4"
            />
          </div>
          <MenuRoleEditor selectedRoles={roles} onChange={setRoles} />
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-input px-4 py-2 text-sm hover:bg-accent"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              {isSubmitting ? "저장 중..." : "저장"}
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}

function flattenTree(items: MenuTreeItem[], result: MenuTreeItem[] = []): MenuTreeItem[] {
  for (const item of items) {
    result.push(item);
    if (item.children.length > 0) flattenTree(item.children, result);
  }
  return result;
}
