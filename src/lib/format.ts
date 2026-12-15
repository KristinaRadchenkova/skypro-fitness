/**
 * Утилиты форматирования текстов API под макет.
 *
 * В макете упражнение подписано «Наклоны вперед 0%», а сервер отдаёт
 * name вместе с нормой: «Наклон вперед (10 повторений)». Норму показываем
 * отдельной строкой, поэтому из названия её убираем.
 */

// \w в JavaScript не покрывает кириллицу, поэтому окончание «повторений» описано явно.
const NORM_SUFFIX = /\s*\(\s*\d+\s*повтор[а-яё]*\s*\)\s*$/iu;

/** «Наклон вперед (10 повторений)» → «Наклон вперед». */
export function cleanExerciseName(name: string): string {
  return name.replace(NORM_SUFFIX, "").trim();
}

/**
 * Имя урока из API: «Утренняя практика / Йога на каждый день / 1 день / Алексей Казубский».
 * Заголовок — первая часть, подзаголовок — остальные (как в макете модалки выбора тренировки).
 */
export function splitWorkoutName(name: string): { title: string; subtitle: string } {
  const parts = name
    .split("/")
    .map((part) => part.trim())
    .filter(Boolean);

  return { title: parts[0] ?? name, subtitle: parts.slice(1).join(" / ") };
}
