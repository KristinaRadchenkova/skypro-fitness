import type { Exercise, Workout } from "@/lib/api";
import {
  clampPercent,
  countCompletedWorkouts,
  courseCtaLabel,
  coursePercent,
  exercisePercent,
  isWorkoutCompleted,
  workoutExercisesPercent,
  workoutPercent,
} from "@/lib/progress";

const exercise = (id: string, quantity: number): Exercise => ({
  _id: id,
  name: `Упражнение ${id}`,
  quantity,
});

const workout = (id: string, exercises: Exercise[]): Workout => ({
  _id: id,
  name: `Урок ${id}`,
  video: "https://www.youtube.com/embed/test",
  exercises,
});

describe("clampPercent", () => {
  it("держит значение в диапазоне 0..100 и округляет", () => {
    expect(clampPercent(-10)).toBe(0);
    expect(clampPercent(0)).toBe(0);
    expect(clampPercent(39.6)).toBe(40);
    expect(clampPercent(150)).toBe(100);
  });
});

describe("exercisePercent", () => {
  it("считает долю от нормы: 2 из 5 = 40%", () => {
    expect(exercisePercent(exercise("a", 5), 2)).toBe(40);
  });

  it("не превышает 100%, если сделано больше нормы", () => {
    expect(exercisePercent(exercise("a", 10), 20)).toBe(100);
  });

  it("возвращает 0 при отсутствии данных и при нулевой норме", () => {
    expect(exercisePercent(exercise("a", 10), undefined)).toBe(0);
    expect(exercisePercent(exercise("a", 0), 5)).toBe(0);
  });
});

describe("workoutPercent и workoutExercisesPercent", () => {
  const exercises = [exercise("a", 10), exercise("b", 10), exercise("c", 5)];

  it("возвращает проценты по каждому упражнению в порядке списка", () => {
    const lesson = workout("w1", exercises);
    expect(
      workoutExercisesPercent(lesson, {
        workoutId: "w1",
        workoutCompleted: false,
        progressData: [5, 10, 5],
      }),
    ).toEqual([50, 100, 100]);
  });

  it("усредняет проценты упражнений", () => {
    const lesson = workout("w1", exercises);
    const progress = { workoutId: "w1", workoutCompleted: false, progressData: [5, 10, 5] };
    // (50 + 100 + 100) / 3 = 83.33 → 83
    expect(workoutPercent(lesson, progress)).toBe(83);
  });

  it("даёт 0, если прогресса нет", () => {
    expect(workoutPercent(workout("w1", exercises), undefined)).toBe(0);
  });
});

describe("isWorkoutCompleted", () => {
  const exercises = [exercise("a", 10), exercise("b", 5)];

  it("доверяет флагу сервера", () => {
    const lesson = workout("w1", exercises);
    expect(
      isWorkoutCompleted(lesson, { workoutId: "w1", workoutCompleted: true, progressData: [0, 0] }),
    ).toBe(true);
  });

  it("считает завершённым, когда все упражнения на 100%", () => {
    const lesson = workout("w1", exercises);
    expect(
      isWorkoutCompleted(lesson, {
        workoutId: "w1",
        workoutCompleted: false,
        progressData: [10, 5],
      }),
    ).toBe(true);
  });

  it("не считает завершённым при частичном прогрессе", () => {
    const lesson = workout("w1", exercises);
    expect(
      isWorkoutCompleted(lesson, {
        workoutId: "w1",
        workoutCompleted: false,
        progressData: [10, 1],
      }),
    ).toBe(false);
  });
});

describe("coursePercent и countCompletedWorkouts", () => {
  const workouts = [
    workout("w1", [exercise("a", 10)]),
    workout("w2", [exercise("b", 10)]),
    workout("w3", [exercise("c", 10)]),
  ];

  it("считает долю завершённых уроков: 2 из 5 = 40% (как в макете)", () => {
    expect(coursePercent(5, 2)).toBe(40);
  });

  it("возвращает 0 при отсутствии уроков", () => {
    expect(coursePercent(0, 0)).toBe(0);
  });

  it("считает завершённые уроки по прогрессу курса", () => {
    const progress = {
      courseId: "c1",
      courseCompleted: false,
      workoutsProgress: [
        { workoutId: "w1", workoutCompleted: true, progressData: [10] },
        { workoutId: "w2", workoutCompleted: false, progressData: [10] },
      ],
    };
    expect(countCompletedWorkouts(workouts, progress)).toBe(2);
  });
});

describe("courseCtaLabel", () => {
  it("меняет подпись кнопки по прогрессу, как в макете", () => {
    expect(courseCtaLabel(0)).toBe("Начать тренировки");
    expect(courseCtaLabel(40)).toBe("Продолжить");
    expect(courseCtaLabel(100)).toBe("Начать заново");
  });
});
