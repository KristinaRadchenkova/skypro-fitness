import type { ReactNode } from "react";
import { Header } from "@/components/Header";

/**
 * Экран-заглушка с шапкой: «загружаем…» (tone="muted") или ошибка (tone="error").
 * Одинаковая разметка для профиля, курса и урока.
 */
export function PageStatus({
  children,
  tone = "muted",
}: {
  children: ReactNode;
  tone?: "muted" | "error";
}) {
  const isError = tone === "error";
  return (
    <div className="min-h-screen bg-surface-page">
      <Header />
      <p
        role={isError ? "alert" : undefined}
        className={`mx-auto max-w-shell px-4 py-[80px] text-[18px] sm:px-6 ${
          isError ? "text-red-600" : "text-ink-muted"
        }`}
      >
        {children}
      </p>
    </div>
  );
}
