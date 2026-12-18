"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { useAuth } from "@/lib/auth/AuthContext";
import { AUTH_FIELDS, authModeText, submitAuth, type AuthMode } from "@/lib/auth/form";
import { ScrollTop } from "@/components/ScrollTop";

/**
 * Страница авторизации (пояснение к макету, фрейм 60:2085): «пользователь должен иметь
 * возможность зарегистрироваться или войти в свой аккаунт».
 *
 * Макет: Log in — фрейм 38:716 (два поля), Sign in — 38:1076 (три поля),
 * Log in error — 38:1140, Sign in error — 38:1186.
 * Поле логина я заменила на электронную почту.
 */
export function AuthScreen() {
  const [mode, setMode] = useState<AuthMode>("login");
  const { login, register } = useAuth();
  const router = useRouter();
  const { submitLabel, switchLabel, nextMode } = authModeText(mode);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-[32px] bg-surface-page p-4">
      <AuthForm
        key={mode}
        fields={AUTH_FIELDS[mode]}
        submitLabel={submitLabel}
        switchLabel={switchLabel}
        onSwitch={() => setMode(nextMode)}
        onSubmit={async (values) => {
          await submitAuth(mode, values, { login, register });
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
