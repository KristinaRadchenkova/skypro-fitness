import { errorMessage } from "@/lib/errors";

describe("errorMessage", () => {
  it("возвращает сообщение Error как есть", () => {
    expect(errorMessage(new Error("Неверный пароль"), "Не удалось выполнить запрос")).toBe(
      "Неверный пароль",
    );
  });

  it("подставляет запасной текст для значений, не являющихся Error", () => {
    expect(errorMessage("boom", "Не удалось загрузить курс")).toBe("Не удалось загрузить курс");
    expect(errorMessage(null, "Запасной текст")).toBe("Запасной текст");
    expect(errorMessage(undefined, "Запасной текст")).toBe("Запасной текст");
  });
});
