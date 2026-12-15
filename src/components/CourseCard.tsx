import Image from "next/image";
import Link from "next/link";
import type { Course } from "@/lib/api";
import { courseTheme } from "@/lib/course-theme";
import { courseCtaLabel, coursePercent } from "@/lib/progress";
import { Button, ButtonLink } from "./Button";
import { MetaChip } from "./MetaChip";
import { CalendarIcon, ClockIcon, MinusCircleIcon, PlusCircleIcon, SignalIcon } from "./icons";
import { ProgressBar } from "./ProgressBar";

/**
 * Карточка курса в двух вариантах из макета:
 *  - "catalog" (фрейм 15:905): картинка 360×325, название, параметры, кнопка «+»;
 *  - "profile" (фрейм 33:1849): то же плюс прогресс и кнопка действия.
 */
type Props = {
  course: Course;
  variant?: "catalog" | "profile";
  percent?: number;
  onAdd?: (courseId: string) => void;
  onRemove?: (courseId: string) => void;
  /** Кнопка «Начать заново» при 100% — сбрасывает прогресс курса (PATCH /courses/:id/reset). */
  onRestart?: (courseId: string) => void;
  /** «Начать тренировки» / «Продолжить» — открывает выбор тренировки курса. */
  onStart?: (courseId: string) => void;
  isBusy?: boolean;
};

export function CourseCard({
  course,
  variant = "catalog",
  percent = 0,
  onAdd,
  onRemove,
  onRestart,
  onStart,
  isBusy = false,
}: Props) {
  const theme = courseTheme(course.nameEN);
  const isProfile = variant === "profile";

  return (
    <article className="relative flex w-full flex-col items-center overflow-hidden rounded-card bg-white pb-[15px] shadow-card">
      <div className="relative h-[325px] w-full overflow-hidden">
        <Image
          src={theme.image}
          alt={course.nameRU}
          fill
          sizes="(max-width: 768px) 100vw, 360px"
          className="object-cover"
          style={{ backgroundColor: theme.color }}
        />

        {variant === "catalog" && onAdd && (
          <button
            type="button"
            aria-label={`Добавить курс «${course.nameRU}»`}
            disabled={isBusy}
            onClick={() => onAdd(course._id)}
            className="absolute top-[20px] right-[20px] rounded-full transition-transform hover:scale-105 disabled:opacity-60"
          >
            <PlusCircleIcon />
          </button>
        )}

        {isProfile && onRemove && (
          <button
            type="button"
            aria-label={`Удалить курс «${course.nameRU}»`}
            title="Удалить курс"
            disabled={isBusy}
            onClick={() => onRemove(course._id)}
            className="absolute top-[20px] right-[20px] rounded-full transition-transform hover:scale-105 disabled:opacity-60"
          >
            <MinusCircleIcon />
          </button>
        )}
      </div>

      <div className="flex w-full flex-col gap-[20px] px-[30px] pt-[24px]">
        <div className="flex flex-col gap-[20px]">
          <h3 className="text-[32px] leading-[1.1] font-medium text-ink">{course.nameRU}</h3>

          <div className="flex flex-wrap gap-x-[6px] gap-y-[6px]">
            <MetaChip icon={<CalendarIcon />}>{course.durationInDays} дней</MetaChip>
            <MetaChip icon={<ClockIcon />}>
              {course.dailyDurationInMinutes.from}-{course.dailyDurationInMinutes.to} мин/день
            </MetaChip>
            <MetaChip icon={<SignalIcon />}>{course.difficulty}</MetaChip>
          </div>

          {isProfile && (
            <div className="flex flex-col gap-[10px] pt-[17px]">
              <p className="text-[18px] text-ink">Прогресс {percent}%</p>
              <ProgressBar percent={percent} label={`Прогресс курса «${course.nameRU}»`} />
            </div>
          )}
        </div>

        {isProfile &&
          (percent >= 100 && onRestart ? (
            <Button size="full" disabled={isBusy} onClick={() => onRestart(course._id)}>
              {courseCtaLabel(percent)}
            </Button>
          ) : onStart ? (
            <Button size="full" disabled={isBusy} onClick={() => onStart(course._id)}>
              {courseCtaLabel(percent)}
            </Button>
          ) : (
            <ButtonLink href={`/courses/${course._id}`} size="full">
              {courseCtaLabel(percent)}
            </ButtonLink>
          ))}

        {!isProfile && (
          <Link
            href={`/courses/${course._id}`}
            className="mb-[15px] text-[16px] text-ink-muted hover:text-blue-primary"
          >
            Подробнее о курсе
          </Link>
        )}
      </div>
    </article>
  );
}

export { coursePercent };
