/**
 * Тесты транспорта: проверяют контракт с сервером, который выяснен запросами
 * к wedev-api.sky.pro (см. src/lib/api/client.ts):
 *  - тело не отправляется с заголовком application/json;
 *  - сообщение об ошибке берётся из поля message ответа.
 */
import { ApiError, request } from "@/lib/api/client";

const originalFetch = global.fetch;

afterEach(() => {
  global.fetch = originalFetch;
});

function mockFetch(response: { ok: boolean; status: number; body: string }) {
  const fetchMock = jest.fn().mockResolvedValue({
    ok: response.ok,
    status: response.status,
    text: async () => response.body,
  });
  global.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

describe("request", () => {
  it("возвращает разобранный JSON и не ставит Content-Type: application/json", async () => {
    const fetchMock = mockFetch({ ok: true, status: 200, body: JSON.stringify([{ _id: "1" }]) });

    const data = await request<{ _id: string }[]>("/courses");

    expect(data).toEqual([{ _id: "1" }]);
    const [, init] = fetchMock.mock.calls[0];
    expect(init.headers).not.toHaveProperty("Content-Type");
    expect(init.body).toBeUndefined();
  });

  it("сериализует тело в строку — сервер ждёт text/plain", async () => {
    const fetchMock = mockFetch({ ok: true, status: 200, body: "{}" });

    await request("/users/me/courses", { method: "POST", body: { courseId: "ab1c3f" } });

    const [, init] = fetchMock.mock.calls[0];
    expect(init.body).toBe('{"courseId":"ab1c3f"}');
    expect(typeof init.body).toBe("string");
  });

  it("прокидывает токен в заголовок Authorization", async () => {
    const fetchMock = mockFetch({ ok: true, status: 200, body: "{}" });

    await request("/users/me", { token: "jwt-token" });

    const [, init] = fetchMock.mock.calls[0];
    expect(init.headers.Authorization).toBe("Bearer jwt-token");
  });

  it("бросает ApiError с сообщением сервера при 400", async () => {
    mockFetch({ ok: false, status: 400, body: JSON.stringify({ message: "Неверный пароль" }) });

    await expect(request("/auth/login", { method: "POST", body: {} })).rejects.toMatchObject({
      message: "Неверный пароль",
      status: 400,
    });
  });

  it("ApiError — это Error, его можно показать пользователю", async () => {
    mockFetch({ ok: false, status: 500, body: JSON.stringify({ message: "Ошибка сервера" }) });

    await expect(request("/courses")).rejects.toBeInstanceOf(ApiError);
  });

  it("подставляет текст по умолчанию, если тело ошибки пустое", async () => {
    mockFetch({ ok: false, status: 405, body: "" });

    await expect(request("/unknown")).rejects.toThrow("Запрос не выполнен (HTTP 405)");
  });
});
