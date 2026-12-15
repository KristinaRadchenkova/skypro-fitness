import { cleanExerciseName, splitWorkoutName } from "@/lib/format";

describe("cleanExerciseName", () => {
  it("убирает норму повторений из названия — в макете имя без скобок", () => {
    expect(cleanExerciseName("Наклон вперед (10 повторений)")).toBe("Наклон вперед");
    expect(cleanExerciseName("Поднятие ног, согнутых в коленях (5 повторений)")).toBe(
      "Поднятие ног, согнутых в коленях",
    );
  });

  it("не трогает названия без нормы и без лишних пробелов", () => {
    expect(cleanExerciseName("Приветствие солнца")).toBe("Приветствие солнца");
    expect(cleanExerciseName("  Асана стоя  ")).toBe("Асана стоя");
  });

  it("не съедает скобку, если она не про повторения", () => {
    expect(cleanExerciseName("Наклон (левая нога)")).toBe("Наклон (левая нога)");
  });
});

describe("splitWorkoutName", () => {
  it("делит имя урока на заголовок и подзаголовок по слэшу", () => {
    expect(
      splitWorkoutName("Утренняя практика / Йога на каждый день / 1 день / Алексей Казубский"),
    ).toEqual({
      title: "Утренняя практика",
      subtitle: "Йога на каждый день / 1 день / Алексей Казубский",
    });
  });

  it("возвращает всё имя как заголовок, если слэшей нет", () => {
    expect(splitWorkoutName("Разминка")).toEqual({ title: "Разминка", subtitle: "" });
  });
});
