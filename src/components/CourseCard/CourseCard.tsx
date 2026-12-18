import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Course } from "@/lib/api";
import { courseTheme } from "@/lib/course-theme";
import { courseCtaLabel } from "@/lib/progress";
import { Button, ButtonLink } from "@/components/Button";
import { MetaChip } from "@/components/MetaChip";
import {
  CalendarIcon,
  ClockIcon,
  MinusCircleIcon,
  PlusCircleIcon,
  SignalIcon,
} from "@/components/icons";
import { ProgressBar } from "@/components/ProgressBar";

/**
 * Карточка курса в двух вариантах из макета:
 *  - "catalog" (фрейм 15:905, мобильный 44:2635): картинка 325, название, параметры, кнопка «+»;
 *  - "profile" (фрейм 33:1849, мобильный 48:3784): то же плюс прогресс и кнопка действия.
 *
 * Мобильные отличия по макету (375px): карточка 343px, название 24px (десктоп 32px),
 * внутренние отступы 21.5px (десктоп 30px), кнопка действия 16px (десктоп 18px).
 * Вся карточка кликабельна (ссылка-оверлей), кнопки «+»/«−»/CTA лежат выше неё (z-20).
 */
type Props = {
  course: Course;
  variant?: "catalog" | "profile";
  percent?: number;
  onAdd?: (courseId: string) => void;
  onRemove?: (courseId: string) => void;
  /** Курс уже в «Моём профиле»: в каталоге вместо «+» показываем «-» (клик убирает курс). */
  isSelected?: boolean;
  /** Кнопка «Начать заново» при 100% — сбрасывает прогресс курса (PATCH /courses/:id/reset). */
  onRestart?: (courseId: string) => void;
  /** «Начать тренировки» / «Продолжить» — открывает выбор тренировки курса. */
  onStart?: (courseId: string) => void;
  isBusy?: boolean;
};

const ctaSize = "w-full px-[26px] py-[16px] text-[16px] sm:text-[18px]";

const roundButtonClass =
  "absolute top-[20px] right-[20px] z-20 rounded-full transition-transform hover:scale-105 disabled:opacity-60";

/** Круглая кнопка-значок поверх баннера: «+», «−» или удаление курса. */
function CardIconButton({
  label,
  title,
  disabled,
  onClick,
  icon,
}: {
  label: string;
  title?: string;
  disabled: boolean;
  onClick: () => void;
  icon: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={roundButtonClass}
    >
      {icon}
    </button>
  );
}

export function CourseCard({
  course,
  variant = "catalog",
  percent = 0,
  onAdd,
  onRemove,
  isSelected = false,
  onRestart,
  onStart,
  isBusy = false,
}: Props) {
  const theme = courseTheme(course.nameEN);
  const isProfile = variant === "profile";

  return (
    <article className="relative flex w-full flex-col items-center overflow-hidden rounded-card bg-white pb-[15px] shadow-card">
      <Link
        href={`/courses/${course._id}`}
        aria-label={`Открыть курс «${course.nameRU}»`}
        className="absolute inset-0 z-10"
      />

      <div className="relative h-[325px] w-full overflow-hidden">
        <Image
          src={theme.image}
          alt={course.nameRU}
          fill
          sizes="(max-width: 768px) 100vw, 360px"
          className="object-cover"
          style={{ backgroundColor: theme.color }}
        />

        {variant === "catalog" &&
          (isSelected
            ? onRemove && (
                <CardIconButton
                  label={`Убрать курс «${course.nameRU}» из профиля`}
                  title="Убрать курс"
                  disabled={isBusy}
                  onClick={() => onRemove(course._id)}
                  icon={<MinusCircleIcon color={theme.color} />}
                />
              )
            : onAdd && (
                <CardIconButton
                  label={`Добавить курс «${course.nameRU}»`}
                  disabled={isBusy}
                  onClick={() => onAdd(course._id)}
                  icon={<PlusCircleIcon color={theme.color} />}
                />
              ))}

        {isProfile && onRemove && (
          <CardIconButton
            label={`Удалить курс «${course.nameRU}»`}
            title="Удалить курс"
            disabled={isBusy}
            onClick={() => onRemove(course._id)}
            icon={<MinusCircleIcon color={theme.color} />}
          />
        )}
      </div>

      <div
        className={`flex w-full flex-col px-[21.5px] pt-[24px] sm:px-[30px] ${
          isProfile ? "gap-[40px]" : ""
        }`}
      >
        <div className="flex flex-col gap-[20px]">
          <h3 className="text-[24px] leading-[1.1] font-medium text-ink sm:text-[32px]">
            {course.nameRU}
          </h3>

          <div className="flex flex-wrap gap-x-[6px] gap-y-[6px]">
            <MetaChip icon={<CalendarIcon />}>{course.durationInDays} дней</MetaChip>
            <MetaChip icon={<ClockIcon />}>
              {course.dailyDurationInMinutes.from}-{course.dailyDurationInMinutes.to} мин/день
            </MetaChip>
            <MetaChip icon={<SignalIcon />}>{course.difficulty}</MetaChip>
          </div>

          {isProfile && (
            <div className="flex flex-col gap-[10px]">
              <p className="text-[18px] text-ink">Прогресс {percent}%</p>
              <ProgressBar percent={percent} label={`Прогресс курса «${course.nameRU}»`} />
            </div>
          )}
        </div>

        {isProfile &&
          (percent >= 100 && onRestart ? (
            <Button
              size="none"
              className={`relative z-20 ${ctaSize}`}
              disabled={isBusy}
              onClick={() => onRestart(course._id)}
            >
              {courseCtaLabel(percent)}
            </Button>
          ) : onStart ? (
            <Button
              size="none"
              className={`relative z-20 ${ctaSize}`}
              disabled={isBusy}
              onClick={() => onStart(course._id)}
            >
              {courseCtaLabel(percent)}
            </Button>
          ) : (
            <ButtonLink
              href={`/courses/${course._id}`}
              size="none"
              className={`relative z-20 ${ctaSize}`}
            >
              {courseCtaLabel(percent)}
            </ButtonLink>
          ))}
      </div>
    </article>
  );
}
