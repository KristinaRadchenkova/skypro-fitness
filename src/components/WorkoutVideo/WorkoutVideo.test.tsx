import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { WorkoutVideo } from "@/components/WorkoutVideo";

const baseProps = {
  poster: "/images/workout-preview.jpg",
  posterColor: "#ffc700",
  title: "Утренняя практика",
};

describe("WorkoutVideo", () => {
  it("показывает превью с кнопкой Play, но не вставляет iframe до клика", () => {
    render(<WorkoutVideo {...baseProps} videoUrl="https://www.youtube.com/embed/oqe98Dxivns" />);

    expect(
      screen.getByRole("button", { name: "Воспроизвести видео тренировки" }),
    ).toBeInTheDocument();
    expect(document.querySelector("iframe")).toBeNull();
  });

  it("по клику вставляет iframe с нормализованной ссылкой на месте превью", async () => {
    render(<WorkoutVideo {...baseProps} videoUrl="https://youtu.be/embed/UjVtcMD4On4" />);

    await userEvent.click(screen.getByRole("button", { name: "Воспроизвести видео тренировки" }));

    const iframe = document.querySelector("iframe");
    expect(iframe).not.toBeNull();
    expect(iframe).toHaveAttribute("src", "https://www.youtube.com/embed/UjVtcMD4On4");
    expect(iframe).toHaveAttribute("title", "Утренняя практика");
    expect(iframe).toHaveAttribute("allowfullscreen");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("без ссылки показывает заглушку вместо кнопки Play", () => {
    render(<WorkoutVideo {...baseProps} videoUrl={null} />);

    expect(screen.getByText("Видео для этого урока пока не добавлено")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(document.querySelector("iframe")).toBeNull();
  });
});
