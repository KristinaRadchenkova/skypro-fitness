"use client";

import { Button } from "./Button";

/**
 * Кнопка «Наверх ↑» внизу страницы — есть на всех страницах.
 *
 * Отступ до предыдущего блока — ровно 40px на всех страницах и ширинах.
 * На страницах курса, урока и входа контейнер — flex-колонка с `gap`, и этот
 * зазор складывается с margin кнопки, поэтому margin подобран с учётом gap:
 *   • блок-контейнер (каталог, профиль): mt 40px;
 *   • flex с gap 40px (страница урока): mt 0 → 40 + 0 = 40px;
 *   • flex с gap 40/60px (страница курса): mt 0 на мобиле, −20px с sm → 40+0 / 60−20;
 *   • карточка формы входа (flex с gap 16px): mt 24px → 16 + 24 = 40px.
 *
 * Раскладка из макета: на мобиле прижата вправо (pr-16px), с sm — по центру.
 */
export function ScrollTop({ offsetClass = "mt-[40px]" }: { offsetClass?: string }) {
  return (
    <div
      className={`flex justify-end pr-[16px] sm:justify-center sm:pr-0 ${offsetClass}`}
    >
      <Button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Наверх"
      >
        Наверх ↑
      </Button>
    </div>
  );
}
