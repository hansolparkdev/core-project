"use client";

interface MenuReorderControlsProps {
  onMoveUp: () => void;
  onMoveDown: () => void;
  isFirst: boolean;
  isLast: boolean;
}

export function MenuReorderControls({
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
}: MenuReorderControlsProps) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={onMoveUp}
        disabled={isFirst}
        aria-label="위로 이동"
        className="rounded p-1 text-xs text-muted-foreground hover:bg-accent disabled:opacity-30 disabled:cursor-not-allowed"
      >
        ▲
      </button>
      <button
        type="button"
        onClick={onMoveDown}
        disabled={isLast}
        aria-label="아래로 이동"
        className="rounded p-1 text-xs text-muted-foreground hover:bg-accent disabled:opacity-30 disabled:cursor-not-allowed"
      >
        ▼
      </button>
    </div>
  );
}
