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
  showTitle = true,
  auth = false,
}: {
  /** Заголовок окна; при showTitle={false} он остаётся только для aria-label. */
  title: string;
  onClose: () => void;
  children: ReactNode;
  testId?: string;
  /** «Выберите тренировку» шире (460px на десктопе) и с полями 30px на мобиле. */
  wide?: boolean;
  dense?: boolean;
  /**
   * Модалка входа (38:716) — без заголовка: в макете сверху стоит только логотип.
   * Текст title при этом остаётся в aria-label для скринридеров.
   */
  showTitle?: boolean;
  /**
   * Модалка входа по фрейму 38:716: 360×425 на десктопе, крестик поверх содержимого,
   * без отдельной строки заголовка (иначе высота уезжает на 64px).
   */
  auth?: boolean;
}) {
  /** Строка заголовка рисуется только когда заголовок нужен визуально. */
  const header = showTitle && !auth;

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
        className={`relative flex max-h-[90vh] w-full flex-col overflow-y-auto rounded-card bg-white shadow-modal ${header ? "gap-[40px]" : "gap-0"} ${wide ? "max-w-[343px] sm:max-w-[460px]" : auth ? "max-w-[343px] sm:max-w-[360px]" : "max-w-[343px] sm:max-w-[426px]"} ${dense ? "p-[30px] sm:p-[40px]" : "p-[40px]"}`}
      >
        {header ? (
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
        ) : (
          <button
            type="button"
            aria-label="Закрыть"
            onClick={onClose}
            className="absolute top-[16px] right-[16px] z-10 text-[24px] leading-none text-ink-muted hover:text-ink"
          >
            ×
          </button>
        )}
        {children}
      </div>
    </div>
  );
}
