"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getCourse, getCourseWorkouts, saveWorkoutProgress } from "@/lib/api";
import type { Course, Workout } from "@/lib/api";
import { courseTheme } from "@/lib/course-theme";
import { cleanExerciseName, splitWorkoutName } from "@/lib/format";
import { isWorkoutCompleted, workoutExercisesPercent } from "@/lib/progress";
import { useAuth } from "@/lib/auth/AuthContext";
import { Button } from "@/components/Button";
import { Header } from "@/components/Header";
import { ScrollTop } from "@/components/ScrollTop";
import { ProgressBar } from "@/components/ProgressBar";
import { ProgressModal } from "@/components/ProgressModal";
import { SelectWorkoutModal } from "@/components/SelectWorkoutModal";
import { WorkoutVideo } from "@/components/WorkoutVideo";

/**
 * Страница тренировки (фреймы 38:1317 / 38:1701 / 38:1948).
 * Пояснение к макету (60:2089): «по клику на выбранную тренировку в своём профиле
 * пользователь попадает на страницу, где может открывать материалы урока
 * (видеоролики на YouTube). У каждого урока есть определённые задания».
 */
export function WorkoutScreen({ courseId, workoutId }: { courseId: string; workoutId: string }) {
  const { user, token, isLoading: isAuthLoading, refreshUser } = useAuth();
  const router = useRouter();

  const [course, setCourse] = useState<Course | null>(null);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSelectOpen, setSelectOpen] = useState(false);
  const [isProgressOpen, setProgressOpen] = useState(false);

  useEffect(() => {
    if (!isAuthLoading && !user) router.replace("/login");
  }, [isAuthLoading, user, router]);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();

    Promise.all([
      getCourse(courseId, controller.signal),
      getCourseWorkouts(courseId, token, controller.signal),
    ])
      .then(([courseData, workoutsData]) => {
        setCourse(courseData);
        setWorkouts(workoutsData);
        setWorkout(workoutsData.find((item) => item._id === workoutId) ?? null);
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setError(cause instanceof Error ? cause.message : "Не удалось загрузить тренировку");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [courseId, workoutId, token]);

  /** Прогресс текущего урока из профиля: массив сделанных повторений по упражнениям. */
  const workoutProgress = useMemo(() => {
    if (!user || !workout) return undefined;
    return user.courseProgress
      .find((item) => item.courseId === courseId)
      ?.workoutsProgress.find((item) => item.workoutId === workout._id);
  }, [user, courseId, workout]);

  /** Проценты по упражнениям; при пройденном уроке макет показывает «Поднятие ног… 40%». */
  const percents = useMemo(() => {
    if (!workout) return [];
    if (workout.exercises.length === 0) {
      return workoutProgress?.progressData ?? [];
    }
    return workoutExercisesPercent(workout, workoutProgress);
  }, [workout, workoutProgress]);

  const handleSave = useCallback(
    async (progressData: number[]) => {
      if (!token || !workout) return;
      await saveWorkoutProgress(token, courseId, workout._id, progressData);
      await refreshUser();
    },
    [token, workout, courseId, refreshUser],
  );

  if (isLoading || isAuthLoading) {
    return (
      <div className="min-h-screen bg-surface-page">
        <Header />
        <p className="mx-auto max-w-shell px-4 py-[80px] text-[18px] text-ink-muted sm:px-6">
          Загружаем тренировку…
        </p>
      </div>
    );
  }

  if (error || !course || !workout) {
    return (
      <div className="min-h-screen bg-surface-page">
        <Header />
        <p
          role="alert"
          className="mx-auto max-w-shell px-4 py-[80px] text-[18px] text-red-600 sm:px-6"
        >
          {error ?? "Тренировка не найдена"}
        </p>
      </div>
    );
  }

  const theme = courseTheme(course.nameEN);
  const completed = isWorkoutCompleted(workout, workoutProgress);

  return (
    <div className="min-h-screen bg-surface-page">
      <Header />

      <main className="mx-auto flex w-full max-w-shell flex-col gap-[40px] px-4 pt-[40px] pb-[30px] sm:px-6 sm:pt-[25px] sm:pb-[100px]">
        <div className="flex flex-col gap-[10px] sm:gap-[24px]">
          <h1 className="text-[24px] leading-none font-medium sm:text-[60px]">{course.nameRU}</h1>
          <p className="text-[16px] text-ink-muted sm:text-[18px]">
            {splitWorkoutName(workout.name).subtitle}
          </p>
        </div>

        {/* Видео урока 1160×639, радиус 30, по центру кнопка Play — плеер встаёт на это место. */}
        <WorkoutVideo
          videoUrl={workout.video}
          poster="/images/workout-preview.jpg"
          posterColor={theme.color}
          title={workout.name}
        />

        {/* Блок упражнений: до 3 колонок по 320px с шагом 60px. */}
        <section className="flex flex-col gap-[40px] rounded-card bg-white p-[30px] shadow-card sm:p-[40px]">
          <h2 className="text-[32px] leading-[1.1] font-medium">Упражнения тренировки</h2>

          {workout.exercises.length === 0 && (
            <p className="text-[18px] text-ink-muted">В этой тренировке пока нет упражнений.</p>
          )}

          <ul className="grid grid-cols-1 gap-[24px] sm:grid-cols-2 sm:gap-[40px] xl:grid-cols-3">
            {workout.exercises.map((exercise, index) => (
              <li key={exercise._id} className="flex flex-col gap-[10px]">
                <p className="text-[18px] text-ink">
                  {cleanExerciseName(exercise.name)} {percents[index] ?? 0}%
                </p>
                <ProgressBar
                  percent={percents[index] ?? 0}
                  label={`Прогресс упражнения «${exercise.name}»`}
                />
                <span className="text-[14px] text-ink-muted">
                  Норма: {exercise.quantity} повторений
                </span>
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-[16px] sm:flex-row sm:flex-wrap">
            <Button
              className="w-full sm:w-auto"
              onClick={() => setProgressOpen(true)}
              disabled={workout.exercises.length === 0}
            >
              {workoutProgress?.progressData?.length
                ? "Обновить свой прогресс"
                : "Заполнить свой прогресс"}
            </Button>
            <Button
              variant="outline"
              className="w-full sm:w-auto"
              onClick={() => setSelectOpen(true)}
            >
              Выбрать тренировку
            </Button>
            {completed && (
              <span className="self-center text-[16px] text-ink-muted">Тренировка завершена</span>
            )}
          </div>
        </section>

        <ScrollTop offsetClass="mt-0" />
      </main>

      {isProgressOpen && (
        <ProgressModal
          workout={workout}
          initial={workoutProgress?.progressData ?? []}
          onClose={() => setProgressOpen(false)}
          onSave={handleSave}
        />
      )}

      {isSelectOpen && (
        <SelectWorkoutModal
          workouts={workouts}
          onClose={() => setSelectOpen(false)}
          onStart={(id) => router.push(`/courses/${courseId}/workouts/${id}`)}
        />
      )}
    </div>
  );
}
