import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CourseCard } from "@/components/CourseCard";
import type { Course } from "@/lib/api";

const course: Course = {
  _id: "ab1c3f",
  nameRU: "Йога",
  nameEN: "Yoga",
  description: "Философия здорового образа жизни",
  directions: ["Йога для новичков", "Классика"],
  fitting: ["Давно хотели попробовать"],
  difficulty: "начальный",
  durationInDays: 20,
  dailyDurationInMinutes: { from: 10, to: 30 },
  order: 1,
  workouts: ["3yvozj"],
};

describe("CourseCard", () => {
  it("показывает название, длительность и сложность из данных курса", () => {
    render(<CourseCard course={course} />);

    expect(screen.getByRole("heading", { name: "Йога" })).toBeInTheDocument();
    expect(screen.getByText("20 дней")).toBeInTheDocument();
    expect(screen.getByText("10-30 мин/день")).toBeInTheDocument();
    expect(screen.getByText("начальный")).toBeInTheDocument();
  });

  it("вызывает onAdd с id курса при клике на «+»", async () => {
    const onAdd = jest.fn();
    render(<CourseCard course={course} onAdd={onAdd} />);

    await userEvent.click(screen.getByRole("button", { name: /Добавить курс/i }));

    expect(onAdd).toHaveBeenCalledWith("ab1c3f");
  });

  it("в каталоге у выбранного курса вместо «+» показывает «−» и убирает курс", async () => {
    const onAdd = jest.fn();
    const onRemove = jest.fn();
    render(<CourseCard course={course} onAdd={onAdd} onRemove={onRemove} isSelected />);

    expect(screen.queryByRole("button", { name: /Добавить курс/i })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Убрать курс/i }));

    expect(onRemove).toHaveBeenCalledWith("ab1c3f");
    expect(onAdd).not.toHaveBeenCalled();
  });

  it("в варианте профиля показывает прогресс и подпись кнопки по проценту", () => {
    render(<CourseCard course={course} variant="profile" percent={40} />);

    expect(screen.getByText("Прогресс 40%")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Продолжить" })).toHaveAttribute(
      "href",
      "/courses/ab1c3f",
    );
  });

  it("при нулевом прогрессе предлагает «Начать тренировки»", () => {
    render(<CourseCard course={course} variant="profile" percent={0} />);
    expect(screen.getByRole("link", { name: "Начать тренировки" })).toBeInTheDocument();
  });

  it("при 100% предлагает «Начать заново»", () => {
    render(<CourseCard course={course} variant="profile" percent={100} />);
    expect(screen.getByRole("link", { name: "Начать заново" })).toBeInTheDocument();
  });

  it("в варианте профиля удаляет курс по кнопке с подсказкой «Удалить курс»", async () => {
    const onRemove = jest.fn();
    render(<CourseCard course={course} variant="profile" percent={40} onRemove={onRemove} />);

    const removeButton = screen.getByRole("button", { name: /Удалить курс/i });
    expect(removeButton).toHaveAttribute("title", "Удалить курс");

    await userEvent.click(removeButton);
    expect(onRemove).toHaveBeenCalledWith("ab1c3f");
  });

  it("при 100% и переданном onRestart вызывает сброс прогресса вместо перехода", async () => {
    const onRestart = jest.fn();
    render(<CourseCard course={course} variant="profile" percent={100} onRestart={onRestart} />);

    await userEvent.click(screen.getByRole("button", { name: "Начать заново" }));
    expect(onRestart).toHaveBeenCalledWith("ab1c3f");
  });

  it("«Начать тренировки» с onStart открывает выбор тренировки, а не страницу курса", async () => {
    const onStart = jest.fn();
    render(<CourseCard course={course} variant="profile" percent={0} onStart={onStart} />);

    await userEvent.click(screen.getByRole("button", { name: "Начать тренировки" }));

    expect(onStart).toHaveBeenCalledWith("ab1c3f");
    expect(screen.queryByRole("link", { name: "Начать тренировки" })).not.toBeInTheDocument();
  });

  it("«Продолжить» тоже идёт через onStart, если он передан", async () => {
    const onStart = jest.fn();
    render(<CourseCard course={course} variant="profile" percent={40} onStart={onStart} />);

    await userEvent.click(screen.getByRole("button", { name: "Продолжить" }));
    expect(onStart).toHaveBeenCalledWith("ab1c3f");
  });
});
