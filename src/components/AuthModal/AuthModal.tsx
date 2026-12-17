"use client";

import { useState } from "react";
import { AuthForm } from "@/components/AuthForm";
import { Modal } from "@/components/Modal";
import { useAuth } from "@/lib/auth/AuthContext";

type Mode = "login" | "signup";

/**
 * Модальное окно авторизации (фрейм 38:716 Log in / 38:1076 Sign in).
 *
 * Зачем: по критерию и макету гость, который нажимает «+» на карточке курса
 * или CTA «Войдите, чтобы добавить курс», должен получить окно входа поверх
 * страницы, а не уехать на отдельный маршрут. После успешного входа окно
 * закрывается само (`onSuccess`), курс можно добавить тем же кликом.
 */
export function AuthModal({
  onClose,
  onSuccess,
  initialMode = "login",
}: {
  onClose: () => void;
  /** Вызывается после успешного входа/регистрации с готовым токеном — окно закрывается. */
  onSuccess?: (token: string) => void;
  initialMode?: Mode;
}) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const { login, register } = useAuth();

  const isLogin = mode === "login";

  return (
    <Modal title={isLogin ? "Вход" : "Регистрация"} onClose={onClose} auth showTitle={false}>
      <AuthForm
        key={mode}
        bare
        submitLabel={isLogin ? "Войти" : "Зарегистрироваться"}
        switchLabel={isLogin ? "Зарегистрироваться" : "Войти"}
        onSwitch={() => setMode(isLogin ? "signup" : "login")}
        fields={
          isLogin
            ? [
                { name: "email", label: "Эл. почта", type: "email", autoComplete: "email" },
                {
                  name: "password",
                  label: "Пароль",
                  type: "password",
                  autoComplete: "current-password",
                },
              ]
            : [
                { name: "email", label: "Эл. почта", type: "email", autoComplete: "email" },
                {
                  name: "password",
                  label: "Пароль",
                  type: "password",
                  autoComplete: "new-password",
                },
                {
                  name: "passwordRepeat",
                  label: "Повторите пароль",
                  type: "password",
                  autoComplete: "new-password",
                },
              ]
        }
        onSubmit={async (values) => {
          if (isLogin) {
            const authToken = await login({ email: values.email, password: values.password });
            onSuccess?.(authToken);
            return;
          }

          if (values.password !== values.passwordRepeat) {
            throw new Error("Пароли не совпадают");
          }

          const authToken = await register({ email: values.email, password: values.password });
          onSuccess?.(authToken);
        }}
      />
    </Modal>
  );
}
