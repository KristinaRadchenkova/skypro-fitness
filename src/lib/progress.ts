/**
 * Расчёт прогресса.
 *
 * Правила сняты с макета и сверены с реальным API:
 *  - прогресс упражнения = выполнено / норма (design: «Поднятие ног… 40%» при 2 из 5);
 *  - прогресс урока = среднее по упражнениям; урок считается завершённым,
 *    когда все упражнения выполнены на 100% (сервер также ставит workoutCompleted);
 *  - прогресс курса = завершённые уроки / все уроки (design: 2 из 5 = 40%).
 */
import type { CourseProgress, Exercise, Workout, WorkoutProgress } from "./api/types";

export const clampPercent = (value: number): number =>
  Math.max(0, Math.min(100, Math.round(value)));

/** Доля выполнения упражнения в процентах, ограниченная 100%. */
export function exercisePercent(exercise: Exercise, done: number | undefined): number {
  if (!exercise.quantity || exercise.quantity <= 0) return 0;
  const safeDone = Number.isFinite(done) ? (done as number) : 0;
  return clampPercent((safeDone / exercise.quantity) * 100);
}

/** Проценты по всем упражнениям урока в порядке exercises. */
export function workoutExercisesPercent(workout: Workout, progress?: WorkoutProgress): number[] {
  return workout.exercises.map((exercise, index) =>
    exercisePercent(exercise, progress?.progressData?.[index]),
  );
}

/** Средний прогресс урока в процентах. */
export function workoutPercent(workout: Workout, progress?: WorkoutProgress): number {
  if (workout.exercises.length === 0) {
    return progress?.workoutCompleted ? 100 : 0;
  }
  const perExercise = workoutExercisesPercent(workout, progress);
  const sum = perExercise.reduce((acc, value) => acc + value, 0);
  return clampPercent(sum / perExercise.length);
}

/** Урок завершён, если сервер так сказал или все упражнения закрыты на 100%. */
export function isWorkoutCompleted(workout: Workout, progress?: WorkoutProgress): boolean {
  if (!progress) return false;
  if (progress.workoutCompleted) return true;
  if (workout.exercises.length === 0) return false;
  return workoutExercisesPercent(workout, progress).every((value) => value >= 100);
}

/** Прогресс курса в процентах: доля завершённых уроков. */
export function coursePercent(totalWorkouts: number, completedWorkouts: number): number {
  if (totalWorkouts <= 0) return 0;
  return clampPercent((completedWorkouts / totalWorkouts) * 100);
}

/** Количество завершённых уроков курса по серверному прогрессу. */
export function countCompletedWorkouts(workouts: Workout[], progress?: CourseProgress): number {
  return workouts.filter((workout) =>
    isWorkoutCompleted(
      workout,
      progress?.workoutsProgress.find((item) => item.workoutId === workout._id),
    ),
  ).length;
}

/** Подпись кнопки карточки курса — зависит от прогресса. */
export function courseCtaLabel(percent: number): string {
  if (percent >= 100) return "Начать заново";
  if (percent > 0) return "Продолжить";
  return "Начать тренировки";
}
