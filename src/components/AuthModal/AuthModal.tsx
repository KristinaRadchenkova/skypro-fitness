"use client";

import { useState } from "react";
import { AuthForm } from "@/components/AuthForm";
import { Modal } from "@/components/Modal";
import { useAuth } from "@/lib/auth/AuthContext";
import { AUTH_FIELDS, authModeText, submitAuth, type AuthMode } from "@/lib/auth/form";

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
  initialMode?: AuthMode;
}) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const { login, register } = useAuth();
  const { title, submitLabel, switchLabel, nextMode } = authModeText(mode);

  return (
    <Modal title={title} onClose={onClose} auth>
      <AuthForm
        key={mode}
        bare
        fields={AUTH_FIELDS[mode]}
        submitLabel={submitLabel}
        switchLabel={switchLabel}
        onSwitch={() => setMode(nextMode)}
        onSubmit={async (values) => {
          onSuccess?.(await submitAuth(mode, values, { login, register }));
        }}
      />
    </Modal>
  );
}
