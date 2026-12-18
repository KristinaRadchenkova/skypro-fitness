import { AUTH_FIELDS, authModeText, submitAuth } from "@/lib/auth/form";

describe("authModeText", () => {
  it("для входа даёт подписи входа и переключатель на регистрацию", () => {
    expect(authModeText("login")).toEqual({
      title: "Вход",
      submitLabel: "Войти",
      switchLabel: "Зарегистрироваться",
      nextMode: "signup",
    });
  });

  it("для регистрации даёт подписи регистрации и переключатель на вход", () => {
    expect(authModeText("signup")).toEqual({
      title: "Регистрация",
      submitLabel: "Зарегистрироваться",
      switchLabel: "Войти",
      nextMode: "login",
    });
  });
});

describe("AUTH_FIELDS", () => {
  it("при входе два поля: почта и пароль с current-password", () => {
    expect(AUTH_FIELDS.login.map((field) => field.name)).toEqual(["email", "password"]);
    expect(AUTH_FIELDS.login[1].autoComplete).toBe("current-password");
  });

  it("при регистрации три поля: почта, пароль и повтор пароля", () => {
    expect(AUTH_FIELDS.signup.map((field) => field.name)).toEqual([
      "email",
      "password",
      "passwordRepeat",
    ]);
    expect(AUTH_FIELDS.signup[1].autoComplete).toBe("new-password");
  });
});

describe("submitAuth", () => {
  const login = jest.fn(async () => "token-login");
  const register = jest.fn(async () => "token-signup");

  beforeEach(() => {
    login.mockClear();
    register.mockClear();
  });

  it("при входе передаёт почту и пароль в login", async () => {
    const token = await submitAuth(
      "login",
      { email: "user@example.com", password: "secret123" },
      { login, register },
    );

    expect(token).toBe("token-login");
    expect(login).toHaveBeenCalledWith({ email: "user@example.com", password: "secret123" });
    expect(register).not.toHaveBeenCalled();
  });

  it("при регистрации передаёт почту и пароль в register", async () => {
    const token = await submitAuth(
      "signup",
      { email: "new@example.com", password: "secret123", passwordRepeat: "secret123" },
      { login, register },
    );

    expect(token).toBe("token-signup");
    expect(register).toHaveBeenCalledWith({ email: "new@example.com", password: "secret123" });
    expect(login).not.toHaveBeenCalled();
  });

  it("не пропускает несовпадение паролей при регистрации", async () => {
    await expect(
      submitAuth(
        "signup",
        { email: "new@example.com", password: "secret123", passwordRepeat: "other" },
        { login, register },
      ),
    ).rejects.toThrow("Пароли не совпадают");

    expect(register).not.toHaveBeenCalled();
  });
});
