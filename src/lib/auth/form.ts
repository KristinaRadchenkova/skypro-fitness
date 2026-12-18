import type { Credentials, SignupPayload } from "@/lib/api";

/** Режим формы авторизации: вход или регистрация. */
export type AuthMode = "login" | "signup";

/** Описание поля формы — им пользуется AuthForm. */
export type AuthField = {
  name: string;
  label: string;
  type?: "text" | "email" | "password";
  autoComplete?: string;
};

const EMAIL_FIELD: AuthField = {
  name: "email",
  label: "Эл. почта",
  type: "email",
  autoComplete: "email",
};

const passwordField = (autoComplete: "current-password" | "new-password"): AuthField => ({
  name: "password",
  label: "Пароль",
  type: "password",
  autoComplete,
});

const PASSWORD_REPEAT_FIELD: AuthField = {
  name: "passwordRepeat",
  label: "Повторите пароль",
  type: "password",
  autoComplete: "new-password",
};

/**
 * Набор полей по макету: Log in (38:716) — почта и пароль,
 * Sign in (38:1076) — те же поля и повтор пароля.
 */
export const AUTH_FIELDS: Record<AuthMode, AuthField[]> = {
  login: [EMAIL_FIELD, passwordField("current-password")],
  signup: [EMAIL_FIELD, passwordField("new-password"), PASSWORD_REPEAT_FIELD],
};

/** Подписи кнопок и заголовка для режима — общие для экрана входа и модалки. */
export function authModeText(mode: AuthMode) {
  const isLogin = mode === "login";
  return {
    title: isLogin ? "Вход" : "Регистрация",
    submitLabel: isLogin ? "Войти" : "Зарегистрироваться",
    switchLabel: isLogin ? "Зарегистрироваться" : "Войти",
    nextMode: (isLogin ? "signup" : "login") as AuthMode,
  };
}

/** Отправка формы: проверяет повтор пароля при регистрации и возвращает токен. */
export async function submitAuth(
  mode: AuthMode,
  values: Record<string, string>,
  {
    login,
    register,
  }: {
    login: (credentials: Credentials) => Promise<string>;
    register: (payload: SignupPayload) => Promise<string>;
  },
): Promise<string> {
  if (mode === "signup" && values.password !== values.passwordRepeat) {
    throw new Error("Пароли не совпадают");
  }

  const credentials: Credentials = { email: values.email, password: values.password };
  return mode === "login" ? login(credentials) : register(credentials);
}
