"use client";

import { useState } from "react";
import Image from "next/image";
import { normalizeVideoUrl } from "@/lib/video";
import { PlayIcon } from "./icons";

/**
 * Видео-блок урока по макету (фрейм 38:1317): 1160×639, радиус 30, превью + кнопка Play 156px.
 *
 * Место под видео подготовлено заранее: превью и кнопка Play видны всегда, а по клику
 * прямо в этом же блоке появляется <iframe> с YouTube-плеером (ссылка из workout.video,
 * прогнанная через normalizeVideoUrl). Модалки и внешних ссылок нет — как в макете.
 *
 * Если у урока нет ссылки на видео, вместо плеера показывается заглушка того же размера,
 * чтобы вёрстка страницы не прыгала.
 */
export function WorkoutVideo({
  videoUrl,
  poster,
  posterColor,
  title,
}: {
  videoUrl?: string | null;
  poster: string;
  posterColor: string;
  title: string;
}) {
  const [isPlaying, setPlaying] = useState(false);
  const normalized = videoUrl ? normalizeVideoUrl(videoUrl) : "";
  const hasVideo = normalized.length > 0;

  return (
    <div className="relative h-[220px] w-full overflow-hidden rounded-card bg-black/5 sm:h-[420px] xl:h-[639px]">
      {isPlaying && hasVideo ? (
        <iframe
          src={normalized}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 size-full border-0"
        />
      ) : (
        <>
          <Image
            src={poster}
            alt=""
            aria-hidden
            fill
            sizes="1160px"
            className="object-cover"
            style={{ backgroundColor: posterColor }}
            priority
          />

          {hasVideo ? (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-label="Воспроизвести видео тренировки"
              className="absolute inset-0 flex items-center justify-center transition-colors hover:bg-black/5"
            >
              <PlayIcon className="size-[80px] sm:size-[156px]" />
            </button>
          ) : (
            <div className="absolute inset-x-0 bottom-[24px] left-[24px] inline-flex w-fit rounded-pill bg-white/90 px-[20px] py-[12px] text-[16px] text-ink-soft">
              Видео для этого урока пока не добавлено
            </div>
          )}
        </>
      )}
    </div>
  );
}
