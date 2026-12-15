import type { ReactNode } from "react";

/** Плашка-параметр карточки курса: иконка + текст на сером фоне (#f7f7f7, p-10, rounded-50). */
export function MetaChip({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-[6px] rounded-chip bg-surface-chip p-[10px] text-[16px] text-ink-soft">
      <span className="flex size-[18px] shrink-0 items-center justify-center">{icon}</span>
      {children}
    </span>
  );
}
