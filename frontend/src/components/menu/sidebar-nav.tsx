"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { useMyMenus } from "@/hooks/use-my-menus";
import type { MyMenuTreeItem } from "@/lib/menu-api";

interface NavItemProps {
  item: MyMenuTreeItem;
  depth: number;
}

function NavItem({ item, depth }: NavItemProps) {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(true);
  const isActive = pathname === item.path;
  const hasChildren = item.children.length > 0;
  const indent = depth * 16;

  return (
    <li>
      <div className="flex items-center">
        <Link
          href={item.path}
          style={{ paddingLeft: `${indent + 12}px` }}
          className={`flex flex-1 items-center gap-2 rounded-md py-2 pr-3 text-sm transition-colors ${
            isActive
              ? "bg-primary text-primary-foreground font-medium"
              : "text-foreground hover:bg-accent"
          }`}
        >
          {item.icon && <span className="text-xs">{item.icon}</span>}
          {item.name}
        </Link>
        {hasChildren && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="px-2 py-1 text-xs text-muted-foreground hover:text-foreground"
            aria-label={expanded ? "접기" : "펼치기"}
          >
            {expanded ? "▾" : "▸"}
          </button>
        )}
      </div>
      {hasChildren && expanded && (
        <ul>
          {item.children.map((child) => (
            <NavItem key={child.id} item={child} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

export function SidebarNav() {
  const { items, isLoading } = useMyMenus();

  if (isLoading) {
    return <div className="p-4 text-sm text-muted-foreground">메뉴 로딩 중...</div>;
  }

  return (
    <nav className="flex flex-col gap-1 p-2">
      <ul className="space-y-0.5">
        {items.map((item) => (
          <NavItem key={item.id} item={item} depth={0} />
        ))}
      </ul>
    </nav>
  );
}
