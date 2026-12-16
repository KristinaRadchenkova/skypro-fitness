"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCourseWorkouts, getCourses, removeCourse, resetCourseProgress } from "@/lib/api";
import type { Course, Workout } from "@/lib/api";
import { coursePercent } from "@/lib/progress";
import { useAuth } from "@/lib/auth/AuthContext";
import { Button } from "./Button";
import { CourseCard } from "./CourseCard";
import { Header } from "./Header";
import { ProfileIcon } from "./icons";
import { SelectWorkoutModal } from "./SelectWorkoutModal";

/**
 * Страница «Профиль» (фрейм 33:1846).
 * Пояснение к макету (60:2087): «пользователь должен иметь возможность выйти из профиля,
 * а также просматривать приобретённые курсы».
 *
 * Кнопки карточки «Начать тренировки» / «Продолжить» открывают модалку выбора тренировки
 * (фрейм 38:2121) и ведут сразу на урок — без промежуточной страницы курса,
 * иначе получалась петля профиль → курс → профиль.
 */
export function ProfileScreen() {
  const { user, token, isLoading, logout, refreshUser } = useAuth();
  const router = useRouter();

  const [courses, setCourses] = useState<Course[]>([]);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [isBusy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Курс, для которого открыта модалка выбора тренировки. */
  const [pickerCourseId, setPickerCourseId] = useState<string | null>(null);
  const [pickerWorkouts, setPickerWorkouts] = useState<Workout[]>([]);
  const [isPickerLoading, setPickerLoading] = useState(false);
  const [pickerError, setPickerError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !user) router.replace("/login");
  }, [isLoading, user, router]);

  /** Ключ списка выбранных курсов: меняется — перезагружаем каталог. */
  const selectedKey = user?.selectedCourses.join(",") ?? "";

  // Один запрос каталога вместо запроса на каждый курс: /users/me отдаёт только id,
  // а карточке нужны название, длительность, сложность и число уроков.
  useEffect(() => {
    if (!selectedKey) return;

    let cancelled = false;
    const wanted = new Set(selectedKey.split(","));

    getCourses()
      .then((all) => {
        if (cancelled) return;
        setCourses(
          all.filter((course) => wanted.has(course._id)).sort((a, b) => a.order - b.order),
        );
        setLoadedKey(selectedKey);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(cause instanceof Error ? cause.message : "Не удалось загрузить курсы");
        setLoadedKey(selectedKey);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedKey]);

  // Уроки нужны только для модалки выбора тренировки — грузим по клику.
  useEffect(() => {
    if (!pickerCourseId || !token) return;

    let cancelled = false;
    getCourseWorkouts(pickerCourseId, token)
      .then((workouts) => {
        if (!cancelled) setPickerWorkouts(workouts);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setPickerError(cause instanceof Error ? cause.message : "Не удалось загрузить тренировки");
      })
      .finally(() => {
        if (!cancelled) setPickerLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [pickerCourseId, token]);

  /** Отфильтровано по актуальному selectedCourses — после удаления карточка исчезает сразу. */
  const visibleCourses = courses.filter(
    (course) => user?.selectedCourses.includes(course._id) ?? false,
  );
  const isCoursesLoading = selectedKey.length > 0 && loadedKey !== selectedKey;

  const handleRestart = useCallback(
    async (courseId: string) => {
      if (!token) return;
      setBusy(true);
      setError(null);
      try {
        await resetCourseProgress(token, courseId);
        await refreshUser();
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Не удалось сбросить прогресс");
      } finally {
        setBusy(false);
      }
    },
    [token, refreshUser],
  );

  const handleStart = useCallback((courseId: string) => {
    setPickerError(null);
    setPickerWorkouts([]);
    setPickerLoading(true);
    setPickerCourseId(courseId);
  }, []);

  const handleRemove = useCallback(
    async (courseId: string) => {
      if (!token) return;
      setBusy(true);
      setError(null);
      try {
        await removeCourse(token, courseId);
        await refreshUser();
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Не удалось удалить курс");
      } finally {
        setBusy(false);
      }
    },
    [token, refreshUser],
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface-page">
        <Header />
        <p className="mx-auto max-w-content px-4 py-[80px] text-[18px] text-ink-muted sm:px-6 lg:px-0">
          Загружаем профиль…
        </p>
      </div>
    );
  }

  if (!user) return null;

  const loginName = user.email.split("@")[0];

  return (
    <div className="min-h-screen bg-surface-page">
      <Header />

      <main className="mx-auto w-full max-w-content px-4 pt-[40px] pb-[30px] sm:px-6 sm:pt-[60px] sm:pb-[100px] lg:px-0">
        <h1 className="text-[24px] leading-[1.1] font-semibold sm:text-[40px]">Профиль</h1>

        <section className="mt-[24px] flex flex-col gap-[30px] rounded-card bg-white p-[30px] shadow-card sm:mt-[40px] sm:flex-row sm:items-start sm:gap-[33px]">
          <ProfileIcon className="mx-auto size-[141px] shrink-0 sm:mx-0 sm:size-[197px]" />

          <div className="flex w-full flex-col gap-[20px] sm:gap-[44px]">
            <div className="flex flex-col gap-[20px] sm:gap-[30px]">
              <p className="text-[24px] leading-[1.1] font-medium sm:text-[32px]">{loginName}</p>
              <p className="text-[16px] sm:text-[18px]">Логин: {user.email}</p>
            </div>
            <Button
              variant="outline"
              size="none"
              className="w-full px-[26px] py-[16px] text-[16px] sm:w-[192px] sm:text-[18px]"
              onClick={logout}
            >
              Выйти
            </Button>
          </div>
        </section>

        <h2 className="mt-[24px] text-[24px] leading-[1.1] font-semibold sm:mt-[60px] sm:text-[40px]">
          Мои курсы
        </h2>

        {error && (
          <p role="alert" className="mt-[20px] text-[16px] text-red-600">
            {error}
          </p>
        )}

        {isCoursesLoading ? (
          <p className="mt-[40px] text-[18px] text-ink-muted">Загружаем курсы…</p>
        ) : visibleCourses.length === 0 ? (
          <p className="mt-[40px] text-[18px] text-ink-muted">
            Пока нет курсов. Выберите подходящий на главной странице.
          </p>
        ) : (
          <ul className="mt-[24px] grid grid-cols-1 gap-[24px] sm:mt-[40px] sm:grid-cols-2 sm:gap-[40px] xl:grid-cols-3">
            {visibleCourses.map((course) => {
              const progress = user.courseProgress.find((item) => item.courseId === course._id);
              const completed =
                progress?.workoutsProgress.filter((item) => item.workoutCompleted).length ?? 0;
              const percent = coursePercent(course.workouts.length, completed);

              return (
                <li key={course._id}>
                  <CourseCard
                    course={course}
                    variant="profile"
                    percent={percent}
                    onRemove={handleRemove}
                    onRestart={handleRestart}
                    onStart={handleStart}
                    isBusy={isBusy}
                  />
                </li>
              );
            })}
          </ul>
        )}

        {/* Кнопка «Наверх» — в мобильном макете профиля (фрейм 48:3932), на десктопе её нет. */}
        <div className="mt-[24px] flex justify-end pr-[16px] sm:hidden">
          <Button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Наверх"
          >
            Наверх ↑
          </Button>
        </div>
      </main>

      {pickerCourseId && (
        <SelectWorkoutModal
          workouts={pickerWorkouts}
          isLoading={isPickerLoading}
          error={pickerError}
          onClose={() => setPickerCourseId(null)}
          onStart={(workoutId) => router.push(`/courses/${pickerCourseId}/workouts/${workoutId}`)}
        />
      )}
    </div>
  );
}
