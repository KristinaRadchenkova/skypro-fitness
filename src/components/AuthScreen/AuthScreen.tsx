"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { useAuth } from "@/lib/auth/AuthContext";
import { ScrollTop } from "@/components/ScrollTop";

type Mode = "login" | "signup";

/**
 * Страница авторизации (пояснение к макету, фрейм 60:2085): «пользователь должен иметь
 * возможность зарегистрироваться или войти в свой аккаунт».
 *
 * Макет: Log in — фрейм 38:716 (два поля), Sign in — 38:1076 (три поля),
 * Log in error — 38:1140, Sign in error — 38:1186.
 * Поле логина заменено на электронную почту по правке заказчика.
 */
export function AuthScreen() {
  const [mode, setMode] = useState<Mode>("login");
  const { login, register } = useAuth();
  const router = useRouter();

  const isLogin = mode === "login";

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-[32px] bg-surface-page p-4">
      <AuthForm
        key={mode}
        submitLabel={isLogin ? "Войти" : "Зарегистрироваться"}
        switchLabel={isLogin ? "Зарегистрироваться" : "Войти"}
        onSwitch={() => setMode(isLogin ? "signup" : "login")}
        fields={
          isLogin
            ? [
                {
                  name: "email",
                  label: "Эл. почта",
                  type: "email",
                  autoComplete: "email",
                },
                {
                  name: "password",
                  label: "Пароль",
                  type: "password",
                  autoComplete: "current-password",
                },
              ]
            : [
                {
                  name: "email",
                  label: "Эл. почта",
                  type: "email",
                  autoComplete: "email",
                },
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
            await login({ email: values.email, password: values.password });
            router.push("/profile");
            return;
          }

          if (values.password !== values.passwordRepeat) {
            throw new Error("Пароли не совпадают");
          }

          await register({ email: values.email, password: values.password });
          router.push("/profile");
        }}
      />

      <div className="flex flex-col items-center gap-[16px]">
        <button
          type="button"
          onClick={() => router.push("/")}
          className="text-[16px] text-ink-muted hover:text-ink"
        >
          На главную
        </button>
        <ScrollTop offsetClass="mt-[24px] w-full" />
      </div>
    </div>
  );
}
