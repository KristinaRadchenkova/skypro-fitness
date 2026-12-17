import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SelectWorkoutModal } from "@/components/SelectWorkoutModal";
import type { Workout } from "@/lib/api";

const workouts: Workout[] = [
  {
    _id: "3yvozj",
    name: "Утренняя практика / Йога на каждый день / 1 день / Алексей Казубский",
    video: "https://www.youtube.com/embed/oqe98Dxivns",
    exercises: [],
  },
  {
    _id: "hfgxlo",
    name: "Красота и здоровье / Йога на каждый день / 2 день / Алексей Казубский",
    video: "https://www.youtube.com/embed/v-xTLFDhoD0",
    exercises: [],
  },
];

describe("SelectWorkoutModal", () => {
  it("показывает список тренировок и запускает первую по умолчанию", async () => {
    const onStart = jest.fn();
    render(<SelectWorkoutModal workouts={workouts} onClose={() => {}} onStart={onStart} />);

    expect(screen.getByRole("dialog", { name: "Выберите тренировку" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Начать" }));
    expect(onStart).toHaveBeenCalledWith("3yvozj");
  });

  it("позволяет выбрать другой урок и запускает его", async () => {
    const onStart = jest.fn();
    render(<SelectWorkoutModal workouts={workouts} onClose={() => {}} onStart={onStart} />);

    await userEvent.click(screen.getByText("Красота и здоровье"));
    await userEvent.click(screen.getByRole("button", { name: "Начать" }));
    expect(onStart).toHaveBeenCalledWith("hfgxlo");
  });

  it("показывает загрузку, а когда список приезжает — кнопка «Начать» активна", async () => {
    const onStart = jest.fn();
    const { rerender } = render(
      <SelectWorkoutModal workouts={[]} isLoading onClose={() => {}} onStart={onStart} />,
    );

    expect(screen.getByText("Загружаем тренировки…")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Начать" })).toBeDisabled();

    rerender(<SelectWorkoutModal workouts={workouts} onClose={() => {}} onStart={onStart} />);

    const startButton = screen.getByRole("button", { name: "Начать" });
    expect(startButton).toBeEnabled();
    await userEvent.click(startButton);
    expect(onStart).toHaveBeenCalledWith("3yvozj");
  });

  it("без тренировок пишет, что их нет", () => {
    render(<SelectWorkoutModal workouts={[]} onClose={() => {}} onStart={() => {}} />);
    expect(screen.getByText("В этом курсе пока нет тренировок.")).toBeInTheDocument();
  });
});
