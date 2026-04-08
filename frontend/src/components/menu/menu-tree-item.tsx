"use client";

import { MenuReorderControls } from "./menu-reorder-controls";
import type { MenuTreeItem } from "@/lib/menu-api";

interface MenuTreeItemProps {
  item: MenuTreeItem;
  siblings: MenuTreeItem[];
  depth: number;
  onEdit: (item: MenuTreeItem) => void;
  onDelete: (item: MenuTreeItem) => void;
  onReorder: (siblings: MenuTreeItem[]) => Promise<void>;
}

export function MenuTreeItemComponent({
  item,
  siblings,
  depth,
  onEdit,
  onDelete,
  onReorder,
}: MenuTreeItemProps) {
  const index = siblings.findIndex((s) => s.id === item.id);
  const indent = depth * 16;

  async function handleMoveUp() {
    if (index <= 0) return;
    const reordered = [...siblings];
    [reordered[index - 1], reordered[index]] = [reordered[index], reordered[index - 1]];
    const updated = reordered.map((m, i) => ({ ...m, sort_order: i + 1 }));
    await onReorder(updated);
  }

  async function handleMoveDown() {
    if (index >= siblings.length - 1) return;
    const reordered = [...siblings];
    [reordered[index], reordered[index + 1]] = [reordered[index + 1], reordered[index]];
    const updated = reordered.map((m, i) => ({ ...m, sort_order: i + 1 }));
    await onReorder(updated);
  }

  return (
    <li>
      <div
        style={{ paddingLeft: `${indent + 8}px` }}
        className={`flex items-center justify-between py-1.5 pr-2 rounded ${
          !item.is_active ? "opacity-50" : ""
        }`}
      >
        <span className="text-sm flex-1 truncate">
          {item.icon && <span className="mr-1 text-xs">{item.icon}</span>}
          {item.name}
          <span className="ml-2 text-xs text-muted-foreground">{item.path}</span>
        </span>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="rounded px-2 py-0.5 text-xs border border-input hover:bg-accent"
          >
            편집
          </button>
          <button
            type="button"
            onClick={() => onDelete(item)}
            className="rounded px-2 py-0.5 text-xs border border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
          >
            삭제
          </button>
          <MenuReorderControls
            onMoveUp={handleMoveUp}
            onMoveDown={handleMoveDown}
            isFirst={index === 0}
            isLast={index === siblings.length - 1}
          />
        </div>
      </div>
      {item.children.length > 0 && (
        <ul>
          {item.children.map((child) => (
            <MenuTreeItemComponent
              key={child.id}
              item={child}
              siblings={item.children}
              depth={depth + 1}
              onEdit={onEdit}
              onDelete={onDelete}
              onReorder={onReorder}
            />
          ))}
        </ul>
      )}
    </li>
  );
}
