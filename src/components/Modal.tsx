"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";

/** Модальное окно из макета (фреймы 38:1799 «Мой прогресс», 38:2121 «Выберите тренировку»). */
export function Modal({
  title,
  onClose,
  children,
  testId,
  wide = false,
  dense = false,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  testId?: string;
  /** «Выберите тренировку» шире (460px на десктопе) и с полями 30px на мобиле. */
  wide?: boolean;
  dense?: boolean;
}) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        data-testid={testId}
        className={`relative flex max-h-[90vh] w-full flex-col gap-[40px] overflow-y-auto rounded-card bg-white shadow-modal ${wide ? "max-w-[343px] sm:max-w-[460px]" : "max-w-[343px] sm:max-w-[426px]"} ${dense ? "p-[30px] sm:p-[40px]" : "p-[40px]"}`}
      >
        <div className="flex items-start justify-between gap-[16px]">
          <h2 className="text-[32px] leading-[1.1] font-medium">{title}</h2>
          <button
            type="button"
            aria-label="Закрыть"
            onClick={onClose}
            className="text-[24px] leading-none text-ink-muted hover:text-ink"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
