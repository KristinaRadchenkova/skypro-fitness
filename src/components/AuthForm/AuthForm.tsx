"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { Logo } from "@/components/Logo";
import { NavBar } from "@/components/NavBar";

type Field = {
  name: string;
  label: string;
  type?: "text" | "email" | "password";
  autoComplete?: string;
};

type Props = {
  fields: Field[];
  submitLabel: string;
  /** Текст ссылки-переключателя между входом и регистрацией. */
  switchLabel: string;
  onSwitch: () => void;
  onSubmit: (values: Record<string, string>) => Promise<void>;
  /** Сообщение от API (неверный пароль, занятая почта) — показывается как есть. */
  error?: string | null;
  /**
   * Форма внутри модального окна (фрейм 38:716): без собственной карточки
   * (белый фон, тень, скругление) и без строки навигации — их даёт модалка.
   */
  bare?: boolean;
};

/**
 * Форма входа и регистрации. Поля и размеры из фреймов 38:716 (Log in) и 38:1076 (Sign in):
 * инпут 280×52, обводка #d0cece, радиус 8px; кнопки-пилюли радиусом 46px.
 *
 * По правке заказчика поле «Логин» заменено на адрес электронной почты:
 * type="email" + подпись «Эл. почта» (как в макете регистрации, фрейм 38:1088).
 */
export function AuthForm({
  fields,
  submitLabel,
  switchLabel,
  onSwitch,
  onSubmit,
  error,
  bare = false,
}: Props) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((field) => [field.name, ""])),
  );
  const [isSubmitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);
    setSubmitting(true);
    try {
      await onSubmit(values);
    } catch (submitError) {
      setValidationError(
        submitError instanceof Error ? submitError.message : "Не удалось выполнить запрос",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const message = error ?? validationError;

  return (
    <form
      onSubmit={handleSubmit}
      className={
        bare
          ? "flex w-full flex-col items-center gap-[48px]"
          : "flex w-full max-w-[343px] flex-col items-center gap-[48px] rounded-card bg-white px-[31.5px] py-[40px] shadow-modal sm:max-w-[360px] sm:p-[40px]"
      }
      noValidate
    >
      {/* В макете (фреймы 38:716, 38:1076) логотип 220×35 стоит внутри карточки, шапки-заголовка нет.
          Строка навигации под логотипом — дополнительная фича сверх макета; в модалке её не дублируем. */}
      <div className="flex w-full flex-col items-center gap-[12px]">
        <Logo />
        {!bare && <NavBar />}
      </div>

      <div className="flex w-full flex-col gap-[34px]">
        <div className="flex w-full flex-col gap-[10px]">
          {fields.map((field) => (
            <label key={field.name} className="w-full">
              <span className="sr-only">{field.label}</span>
              <input
                name={field.name}
                type={field.type ?? "text"}
                autoComplete={field.autoComplete}
                placeholder={field.label}
                value={values[field.name]}
                onChange={(event) =>
                  setValues((prev) => ({ ...prev, [field.name]: event.target.value }))
                }
                required
                className="h-[52px] w-full rounded-input border border-line px-[18px] text-[18px] text-ink placeholder:text-line focus:border-blue-primary focus:outline-none"
              />
            </label>
          ))}
        </div>

        {message && (
          <p role="alert" className="text-[16px] text-red-600">
            {message}
          </p>
        )}

        <div className="flex w-full flex-col gap-[10px]">
          <Button type="submit" size="full" disabled={isSubmitting}>
            {isSubmitting ? "Подождите…" : submitLabel}
          </Button>
          <Button type="button" size="full" variant="outline" onClick={onSwitch}>
            {switchLabel}
          </Button>
        </div>
      </div>
    </form>
  );
}
