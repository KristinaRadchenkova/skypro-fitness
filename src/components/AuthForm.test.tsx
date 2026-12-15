import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthForm } from "@/components/AuthForm";

const loginFields = [
  { name: "email", label: "Эл. почта", type: "email" as const, autoComplete: "email" },
  { name: "password", label: "Пароль", type: "password" as const },
];

describe("AuthForm", () => {
  it("показывает поле электронной почты, а не «Логин»", () => {
    render(
      <AuthForm
        title="Вход"
        fields={loginFields}
        submitLabel="Войти"
        switchLabel="Зарегистрироваться"
        onSwitch={() => {}}
        onSubmit={async () => {}}
      />,
    );

    const emailInput = screen.getByPlaceholderText("Эл. почта");
    expect(emailInput).toHaveAttribute("type", "email");
    expect(screen.queryByPlaceholderText("Логин")).not.toBeInTheDocument();
  });

  it("передаёт в onSubmit значения email и пароля", async () => {
    const onSubmit = jest.fn().mockResolvedValue(undefined);
    render(
      <AuthForm
        title="Вход"
        fields={loginFields}
        submitLabel="Войти"
        switchLabel="Зарегистрироваться"
        onSwitch={() => {}}
        onSubmit={onSubmit}
      />,
    );

    await userEvent.type(screen.getByPlaceholderText("Эл. почта"), "user@example.com");
    await userEvent.type(screen.getByPlaceholderText("Пароль"), "Qwerty!123");
    await userEvent.click(screen.getByRole("button", { name: "Войти" }));

    expect(onSubmit).toHaveBeenCalledWith({ email: "user@example.com", password: "Qwerty!123" });
  });

  it("показывает сообщение об ошибке от API", async () => {
    const onSubmit = jest.fn().mockRejectedValue(new Error("Неверный пароль"));
    render(
      <AuthForm
        title="Вход"
        fields={loginFields}
        submitLabel="Войти"
        switchLabel="Зарегистрироваться"
        onSwitch={() => {}}
        onSubmit={onSubmit}
      />,
    );

    await userEvent.type(screen.getByPlaceholderText("Эл. почта"), "user@example.com");
    await userEvent.type(screen.getByPlaceholderText("Пароль"), "wrong");
    await userEvent.click(screen.getByRole("button", { name: "Войти" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Неверный пароль");
  });

  it("переключает режим по кнопке", async () => {
    const onSwitch = jest.fn();
    render(
      <AuthForm
        title="Вход"
        fields={loginFields}
        submitLabel="Войти"
        switchLabel="Зарегистрироваться"
        onSwitch={onSwitch}
        onSubmit={async () => {}}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Зарегистрироваться" }));
    expect(onSwitch).toHaveBeenCalled();
  });
});
