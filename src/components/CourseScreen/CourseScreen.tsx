"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { addCourse, getCourse, getCourseWorkouts } from "@/lib/api";
import type { Course, Workout } from "@/lib/api";
import { courseTheme } from "@/lib/course-theme";
import { errorMessage } from "@/lib/errors";
import { useAuth } from "@/lib/auth/AuthContext";
import { AuthModal } from "@/components/AuthModal";
import { CourseCta } from "@/components/CourseCta";
import { Header } from "@/components/Header";
import { PageStatus } from "@/components/PageStatus";
import { ScrollTop } from "@/components/ScrollTop";
import { SparkleIcon } from "@/components/icons";
import { SelectWorkoutModal } from "@/components/SelectWorkoutModal";

/**
 * Страница курса.
 * Пояснение к макету (60:2083): «По клику на выбранный курс неавторизованный пользователь
 * или пользователь, не приобретавший данный курс, попадает на страницу, где может
 * ознакомиться с его описанием».
 *
 * Фреймы: 29:1050 (авторизован — кнопка «Добавить курс»),
 * 38:915 (гость — кнопка «Войдите, чтобы добавить курс»).
 *
 * Для купленного курса кнопка «Перейти к тренировкам» открывает модалку выбора
 * тренировки (фрейм 38:2121) и ведёт сразу на урок: ссылка на /profile давала петлю
 * профиль → курс → профиль.
 */
export function CourseScreen({ courseId }: { courseId: string }) {
  const { token, user, refreshUser } = useAuth();
  const router = useRouter();

  const [course, setCourse] = useState<Course | null>(null);
  const [isLoading, setLoading] = useState(true);
  const [isBusy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [workouts, setWorkouts] = useState<Workout[] | null>(null);
  const [pickerError, setPickerError] = useState<string | null>(null);
  const [isPickerOpen, setPickerOpen] = useState(false);
  // Гость нажимает «Добавить курс» — показываем окно входа (фрейм 38:716).
  const [isAuthOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    getCourse(courseId, controller.signal)
      .then(setCourse)
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setError(errorMessage(cause, "Не удалось загрузить курс"));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [courseId]);

  const isOwned = Boolean(user?.selectedCourses.includes(courseId));

  // Уроки нужны для модалки выбора тренировки; грузим их только для купленного курса.
  useEffect(() => {
    if (!token || !isOwned) return;
    const controller = new AbortController();

    getCourseWorkouts(courseId, token, controller.signal)
      .then(setWorkouts)
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setPickerError(errorMessage(cause, "Не удалось загрузить тренировки"));
        setWorkouts([]);
      });

    return () => controller.abort();
  }, [courseId, token, isOwned]);

  const addWithToken = useCallback(
    async (authToken: string) => {
      setBusy(true);
      setError(null);
      try {
        await addCourse(authToken, courseId);
        await refreshUser(authToken);
        setNotice("Курс добавлен в «Мой профиль»");
      } catch (cause) {
        setError(errorMessage(cause, "Не удалось добавить курс"));
      } finally {
        setBusy(false);
      }
    },
    [courseId, refreshUser],
  );

  const handleAdd = useCallback(async () => {
    // Гость не может добавить курс — открываем модальное окно входа,
    // а сам курс добавится сразу после авторизации.
    if (!token) {
      setAuthOpen(true);
      return;
    }

    await addWithToken(token);
  }, [token, addWithToken]);

  if (isLoading) {
    return <PageStatus>Загружаем курс…</PageStatus>;
  }

  if (error && !course) {
    return <PageStatus tone="error">{error}</PageStatus>;
  }

  if (!course) return null;

  const theme = courseTheme(course.nameEN);

  const ctaLabel = !token
    ? "Войдите, чтобы добавить курс"
    : isOwned
      ? "Перейти к тренировкам"
      : "Добавить курс";

  return (
    <div className="min-h-screen overflow-x-clip bg-surface-page">
      <Header />

      <main className="mx-auto flex w-full max-w-shell flex-col gap-[40px] px-4 pt-[40px] pb-[30px] sm:gap-[60px] sm:px-6 sm:pt-[60px] sm:pb-[100px]">
        {/* Баннер курса: 1160×310, радиус 30, название белым 60px. */}
        <section
          className="relative flex h-[389px] items-start overflow-hidden rounded-card px-[30px] pt-[30px] sm:h-[310px] sm:px-[40px] sm:pt-[40px]"
          style={{ backgroundColor: theme.color }}
        >
          <h1 className="relative z-10 max-w-[300px] text-[32px] leading-[1.1] font-medium text-white sm:text-[60px]">
            {course.nameRU}
          </h1>
          {/* Фото позиционируется от ПРАВОГО края карточки (right −231px, как в макете 1440),
              поэтому при сужении окна карточка обрезает картинку слева, а фигура остаётся видна.
              Мобилка (фрейм 44:2420) обрезает слева изначально — left −230px. */}
          <div className="absolute top-[-57px] left-[-230px] h-[557px] w-[795px] max-w-none sm:top-[-231px] sm:right-[-231px] sm:left-auto sm:h-[683px] sm:w-[1023px]">
            <Image
              src={theme.image}
              alt=""
              aria-hidden
              fill
              sizes="1023px"
              className="object-cover"
              priority
            />
          </div>
        </section>

        {/* «Подойдет для вас, если:» — тёмные карточки с зелёными номерами. */}
        <section className="flex flex-col gap-[24px] sm:gap-[40px]">
          <h2 className="text-[24px] leading-[1.1] font-medium sm:text-[40px] sm:font-semibold">
            Подойдет для вас, если:
          </h2>
          <ul className="flex flex-wrap gap-[17px] xl:grid xl:grid-cols-[368fr_431fr_327fr]">
            {course.fitting.map((item, index) => (
              <li
                key={item}
                className="flex w-full items-center gap-[25px] rounded-[28px] p-[20px]"
                style={{
                  backgroundImage:
                    "linear-gradient(141.62deg, rgb(21, 23, 32) 34.98%, rgb(30, 33, 46) 91.5%)",
                }}
              >
                <span className="text-[75px] leading-[1.35] font-medium text-accent">
                  {index + 1}
                </span>
                <p className="max-w-[323px] text-[18px] leading-[1.1] text-white sm:text-[24px]">
                  {item}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* «Направления» — салатовая плашка. */}
        <section className="flex flex-col gap-[24px] sm:gap-[40px]">
          <h2 className="text-[24px] leading-[1.1] font-medium sm:text-[40px] sm:font-semibold">
            Направления
          </h2>
          <ul className="grid grid-cols-1 gap-x-[124px] gap-y-[24px] rounded-[28px] bg-accent p-[30px] sm:grid-cols-2 sm:gap-y-[34px] xl:grid-cols-3">
            {course.directions.map((direction) => (
              <li key={direction} className="flex items-start gap-[8px]">
                <SparkleIcon className="size-[26px] shrink-0" />
                <span className="text-[24px] leading-[1.1]">{direction}</span>
              </li>
            ))}
          </ul>
        </section>

        <CourseCta
          isOwned={isOwned}
          ctaLabel={ctaLabel}
          isBusy={isBusy}
          notice={notice}
          error={error}
          onAdd={handleAdd}
          onOpenPicker={() => setPickerOpen(true)}
        />

        <ScrollTop offsetClass="mt-0 sm:-mt-[20px]" />
      </main>

      {isAuthOpen && (
        <AuthModal
          onClose={() => setAuthOpen(false)}
          onSuccess={(authToken) => {
            setAuthOpen(false);
            void addWithToken(authToken);
          }}
        />
      )}

      {isPickerOpen && (
        <SelectWorkoutModal
          workouts={workouts ?? []}
          isLoading={workouts === null && !pickerError}
          error={pickerError}
          onClose={() => setPickerOpen(false)}
          onStart={(workoutId) => router.push(`/courses/${courseId}/workouts/${workoutId}`)}
        />
      )}
    </div>
  );
}
