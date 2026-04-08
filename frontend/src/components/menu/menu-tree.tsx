"use client";

import { useState } from "react";

import { MenuFormSheet } from "./menu-form-sheet";
import { MenuTreeItemComponent } from "./menu-tree-item";
import { useMenuTree, useCreateMenu, useUpdateMenu, useDeleteMenu, useReorderMenus } from "@/hooks/use-menu-tree";
import type { MenuCreatePayload, MenuTreeItem, MenuUpdatePayload } from "@/lib/menu-api";

export function MenuTree() {
  const { items, isLoading, error } = useMenuTree();
  const createMenu = useCreateMenu();
  const updateMenu = useUpdateMenu();
  const deleteMenu = useDeleteMenu();
  const reorderMenus = useReorderMenus();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<MenuTreeItem | null>(null);

  function handleEdit(item: MenuTreeItem) {
    setEditTarget(item);
    setSheetOpen(true);
  }

  function handleAdd() {
    setEditTarget(null);
    setSheetOpen(true);
  }

  async function handleDelete(item: MenuTreeItem) {
    if (!confirm(`"${item.name}" 메뉴를 삭제하시겠습니까?`)) return;
    await deleteMenu.mutateAsync(item.id);
  }

  async function handleSubmit(data: MenuCreatePayload | MenuUpdatePayload) {
    if (editTarget) {
      await updateMenu.mutateAsync({ id: editTarget.id, data: data as MenuUpdatePayload });
    } else {
      await createMenu.mutateAsync(data as MenuCreatePayload);
    }
    setSheetOpen(false);
  }

  async function handleReorder(siblings: MenuTreeItem[]) {
    const parentId = siblings[0]?.parent_id ?? null;
    await reorderMenus.mutateAsync({
      parent_id: parentId,
      items: siblings.map((m) => ({ id: m.id, sort_order: m.sort_order })),
    });
  }

  if (isLoading) return <div className="p-4 text-sm">로딩 중...</div>;
  if (error) return <div className="p-4 text-sm text-destructive">{error}</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">메뉴 관리</h1>
        <button
          type="button"
          onClick={handleAdd}
          className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground hover:bg-primary/90"
        >
          메뉴 추가
        </button>
      </div>
      <ul className="rounded-md border divide-y">
        {items.map((item) => (
          <MenuTreeItemComponent
            key={item.id}
            item={item}
            siblings={items}
            depth={0}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onReorder={handleReorder}
          />
        ))}
      </ul>
      <MenuFormSheet
        key={editTarget?.id ?? "new"}
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onSubmit={handleSubmit}
        initialData={editTarget}
        allMenus={items}
      />
    </div>
  );
}
