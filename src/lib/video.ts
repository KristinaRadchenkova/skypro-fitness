/**
 * Приведение ссылки на видео к виду, пригодному для <iframe src>.
 *
 * API отдаёт поле workout.video, и почти все значения — корректные embed-ссылки
 * YouTube ("https://www.youtube.com/embed/<id>"). Исключение нашлось в данных:
 * у урока hwsut5 (Фитнес, «Урок 2. Основные движения») ссылка записана как
 * "https://youtu.be/embed/UjVtcMD4On4" — такой путь не открывает плеер,
 * поэтому нормализуем короткие и watch-ссылки в канонический embed.
 */

const ID = "[\\w-]{11}";

const SHORT_LINK = new RegExp(`^https?://(?:www\\.)?youtu\\.be/(?:embed/)?(${ID})`, "i");
const WATCH_LINK = new RegExp(`^https?://(?:www\\.)?youtube\\.com/watch\\?(?:.*&)?v=(${ID})`, "i");
const SHORTS_LINK = new RegExp(`^https?://(?:www\\.)?youtube\\.com/shorts/(${ID})`, "i");
const EMBED_LINK = /^https?:\/\/(?:www\.)?youtube(?:-nocookie)?\.com\/embed\/[\w-]+/i;

export function normalizeVideoUrl(raw: string): string {
  const url = raw.trim();

  if (EMBED_LINK.test(url)) return url;

  const short = url.match(SHORT_LINK);
  if (short) return `https://www.youtube.com/embed/${short[1]}`;

  const watch = url.match(WATCH_LINK);
  if (watch) return `https://www.youtube.com/embed/${watch[1]}`;

  const shorts = url.match(SHORTS_LINK);
  if (shorts) return `https://www.youtube.com/embed/${shorts[1]}`;

  return url;
}
