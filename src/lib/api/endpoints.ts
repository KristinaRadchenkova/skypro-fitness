/**
 * Эндпоинты SkyFitnessPro — единственное место, где описаны пути API.
 *
 * Проверено на живом сервере:
 *   GET    /courses                     — список курсов (публично)
 *   GET    /courses/:id                 — курс (публично)
 *   GET    /courses/:id/workouts        — уроки курса (нужен токен)
 *   GET    /workouts/:id                — урок с упражнениями (нужен токен)
 *   POST   /auth/register               — регистрация, 201
 *   POST   /auth/login                  — вход, { token }
 *   GET    /users/me                    — профиль с selectedCourses и courseProgress
 *   POST   /users/me/courses            — добавить курс, тело { courseId }
 *   DELETE /users/me/courses/:courseId  — удалить курс
 *   PATCH  /courses/:courseId/workouts/:workoutId — прогресс, тело { progressData: number[] }
 *   GET    /users/me/progress?courseId=…[&workoutId=…] — прогресс курса или урока
 *   PATCH  /courses/:courseId/reset     — сбросить весь прогресс курса
 *   PATCH  /courses/:courseId/workouts/:workoutId/reset — сбросить прогресс урока
 *
 * Источник контракта: README и исходники pages/api/fitness в
 * https://github.com/AlenaSol/webdev-hw-api (прежний адрес GlebkaF/webdev-hw-api).
 */
import { request } from "./client";
import { mockCourses, mockWorkouts } from "./mock-data";
import type {
  AuthResponse,
  Course,
  CourseProgress,
  Credentials,
  SignupPayload,
  User,
  UserResponse,
  Workout,
  WorkoutProgress,
} from "./types";

/** Режим работы: mock включают тесты и офлайн-демо через NEXT_PUBLIC_API_MODE. */
const useMock = process.env.NEXT_PUBLIC_API_MODE === "mock";

const delay = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getCourses(signal?: AbortSignal): Promise<Course[]> {
  if (useMock) {
    await delay();
    return mockCourses;
  }
  return request<Course[]>("/courses", { signal });
}

export async function getCourse(courseId: string, signal?: AbortSignal): Promise<Course> {
  if (useMock) {
    await delay();
    const course = mockCourses.find((item) => item._id === courseId);
    if (!course) throw new Error("Курс не найден");
    return course;
  }
  return request<Course>(`/courses/${courseId}`, { signal });
}

export async function getCourseWorkouts(
  courseId: string,
  token: string,
  signal?: AbortSignal,
): Promise<Workout[]> {
  if (useMock) {
    await delay();
    return mockWorkouts[courseId] ?? [];
  }
  return request<Workout[]>(`/courses/${courseId}/workouts`, { token, signal });
}

export async function getWorkout(
  workoutId: string,
  token: string,
  signal?: AbortSignal,
): Promise<Workout> {
  if (useMock) {
    await delay();
    const workout = Object.values(mockWorkouts)
      .flat()
      .find((item) => item._id === workoutId);
    if (!workout) throw new Error("Тренировка не найдена");
    return workout;
  }
  return request<Workout>(`/workouts/${workoutId}`, { token, signal });
}

export async function login(payload: Credentials): Promise<AuthResponse> {
  if (useMock) {
    await delay();
    return { token: "mock-token" };
  }
  return request<AuthResponse>("/auth/login", { method: "POST", body: payload });
}

export async function register(payload: SignupPayload): Promise<AuthResponse> {
  const { email, password } = payload;
  if (useMock) {
    await delay();
    return { token: "mock-token" };
  }
  // Сервер принимает email+password; подтверждение пароля проверяется на клиенте.
  await request<{ message: string }>("/auth/register", {
    method: "POST",
    body: { email, password },
  });
  // POST /auth/register отвечает 201 «Регистрация прошла успешно!» БЕЗ токена,
  // поэтому сразу запрашиваем вход тем же паролем, чтобы получить сессию.
  return request<AuthResponse>("/auth/login", { method: "POST", body: { email, password } });
}

export async function getCurrentUser(token: string, signal?: AbortSignal): Promise<User> {
  if (useMock) {
    await delay();
    return {
      _id: "mock-user",
      email: "user@example.com",
      selectedCourses: ["ab1c3f"],
      courseProgress: [],
    };
  }
  const response = await request<UserResponse>("/users/me", { token, signal });
  return response.user;
}

export async function addCourse(token: string, courseId: string): Promise<void> {
  if (useMock) {
    await delay();
    return;
  }
  await request<{ message: string }>("/users/me/courses", {
    method: "POST",
    token,
    body: { courseId },
  });
}

export async function removeCourse(token: string, courseId: string): Promise<void> {
  if (useMock) {
    await delay();
    return;
  }
  await request<{ message: string }>(`/users/me/courses/${courseId}`, {
    method: "DELETE",
    token,
  });
}

/** Прогресс урока: массив «сколько повторений сделано» по упражнениям. */
export async function saveWorkoutProgress(
  token: string,
  courseId: string,
  workoutId: string,
  progressData: number[],
): Promise<void> {
  if (useMock) {
    await delay();
    return;
  }
  await request<{ message: string }>(`/courses/${courseId}/workouts/${workoutId}`, {
    method: "PATCH",
    token,
    body: { progressData },
  });
}

/** Прогресс по курсу целиком: GET /users/me/progress?courseId=… (без прогресса вернёт { courseId }). */
export async function getCourseProgress(
  token: string,
  courseId: string,
  signal?: AbortSignal,
): Promise<Partial<CourseProgress>> {
  if (useMock) {
    await delay();
    return { courseId };
  }
  return request<Partial<CourseProgress>>(
    `/users/me/progress?courseId=${encodeURIComponent(courseId)}`,
    { token, signal },
  );
}

/** Прогресс по одному уроку: GET /users/me/progress?courseId=…&workoutId=… */
export async function getWorkoutProgress(
  token: string,
  courseId: string,
  workoutId: string,
  signal?: AbortSignal,
): Promise<Partial<WorkoutProgress>> {
  if (useMock) {
    await delay();
    return { workoutId };
  }
  return request<Partial<WorkoutProgress>>(
    `/users/me/progress?courseId=${encodeURIComponent(courseId)}&workoutId=${encodeURIComponent(workoutId)}`,
    { token, signal },
  );
}

/** Сброс всего прогресса курса — кнопка «Начать заново» в профиле. */
export async function resetCourseProgress(token: string, courseId: string): Promise<void> {
  if (useMock) {
    await delay();
    return;
  }
  await request<{ message: string }>(`/courses/${courseId}/reset`, {
    method: "PATCH",
    token,
  });
}

/** Сброс прогресса одного урока. */
export async function resetWorkoutProgress(
  token: string,
  courseId: string,
  workoutId: string,
): Promise<void> {
  if (useMock) {
    await delay();
    return;
  }
  await request<{ message: string }>(`/courses/${courseId}/workouts/${workoutId}/reset`, {
    method: "PATCH",
    token,
  });
}
