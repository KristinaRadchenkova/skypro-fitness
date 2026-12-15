/**
 * Доменные типы SkyFitnessPro.
 *
 * Форма объектов повторяет ответы API wedev-api.sky.pro/api/fitness
 * (проверено запросами: GET /courses, GET /courses/:id, GET /courses/:id/workouts,
 * GET /workouts/:id, GET /users/me). Изменять имена полей нельзя — их ждут мапперы.
 */

export type Difficulty = "начальный" | "средний" | "сложный" | string;

export type DailyDuration = {
  from: number;
  to: number;
};

export type Exercise = {
  _id: string;
  name: string;
  /** Норма повторений: прогресс считается относительно неё. */
  quantity: number;
};

export type Workout = {
  _id: string;
  /** Полное имя урока вида «Утренняя практика / Йога на каждый день / 1 день / Автор». */
  name: string;
  /** Ссылка на embed-плеер YouTube. */
  video: string;
  exercises: Exercise[];
};

export type Course = {
  _id: string;
  nameRU: string;
  nameEN: string;
  description: string;
  directions: string[];
  fitting: string[];
  difficulty: Difficulty;
  durationInDays: number;
  dailyDurationInMinutes: DailyDuration;
  order: number;
  /** Порядок уроков курса задаётся порядком id в этом массиве. */
  workouts: string[];
};

export type User = {
  _id: string;
  email: string;
  selectedCourses: string[];
  courseProgress: CourseProgress[];
};

export type WorkoutProgress = {
  workoutId: string;
  workoutCompleted: boolean;
  /**
   * Значения по упражнениям в порядке exercises у тренировки.
   * Число в позиции i — сколько повторений сделал пользователь.
   */
  progressData: number[];
};

export type CourseProgress = {
  courseId: string;
  courseCompleted: boolean;
  workoutsProgress: WorkoutProgress[];
};

export type AuthResponse = {
  token: string;
};

export type UserResponse = {
  user: User;
};

export type Credentials = {
  email: string;
  password: string;
};

export type SignupPayload = Credentials & {
  passwordRepeat?: string;
};
