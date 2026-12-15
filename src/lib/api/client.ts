/**
 * Транспорт API SkyFitnessPro.
 *
 * Особенность сервера wedev-api.sky.pro: он отвергает запросы с заголовком
 * `Content-Type: application/json` («эта API не умеет работать с этим заголовком»),
 * но принимает тот же JSON как `text/plain`. Поэтому тело всегда сериализуется
 * вручную и отправляется строкой — fetch сам выставит text/plain;charset=UTF-8.
 */

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "https://wedev-api.sky.pro/api/fitness";

/** Ошибка API с сообщением сервера и HTTP-кодом — форма показывает message как есть. */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string | null;
  /** Внешний AbortSignal — используется в useEffect/тестах. */
  signal?: AbortSignal;
};

type ErrorBody = { message?: string; error?: string };

function buildHeaders(token?: string | null): HeadersInit {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

/**
 * Универсальный запрос. Возвращает распарсенный JSON либо бросает ApiError
 * с текстом от сервера, чтобы его можно было показать пользователю.
 */
export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, token, signal } = options;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: buildHeaders(token),
    // Строка вместо объекта: сервер ждёт text/plain, см. комментарий выше.
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });

  const text = await response.text();
  const data: unknown = text ? safeJsonParse(text) : null;

  if (!response.ok) {
    const payload = (data ?? {}) as ErrorBody;
    const message =
      payload.message ?? payload.error ?? `Запрос не выполнен (HTTP ${response.status})`;
    throw new ApiError(message, response.status);
  }

  return data as T;
}

function safeJsonParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
