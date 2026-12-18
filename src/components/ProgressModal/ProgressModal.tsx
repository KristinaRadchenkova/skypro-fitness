"use client";

import { useState } from "react";
import Image from "next/image";
import type { Workout } from "@/lib/api";
import { Button } from "@/components/Button";
import { cleanExerciseName } from "@/lib/format";
import { errorMessage } from "@/lib/errors";
import { Modal } from "@/components/Modal";

/**
 * Модальное окно «Мой прогресс» (фрейм 38:1799).
 * Один вопрос на упражнение: «Сколько раз вы сделали …?» и числовой ввод,
 * кнопка «Сохранить». Сохранение — PATCH /courses/:courseId/workouts/:workoutId
 * с телом { progressData: number[] } (порядок значений = порядок упражнений).
 */
export function ProgressModal({
  workout,
  initial,
  onClose,
  onSave,
}: {
  workout: Workout;
  initial: number[];
  onClose: () => void;
  onSave: (progressData: number[]) => Promise<void>;
}) {
  const [values, setValues] = useState<string[]>(() =>
    workout.exercises.map((_, index) => String(initial[index] ?? 0)),
  );
  const [isSaving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** После успешного PATCH показываем «Ваш прогресс засчитан!» (фрейм 38:2031). */
  const [isAccepted, setAccepted] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      await onSave(values.map((value) => Math.max(0, Number(value) || 0)));
      setAccepted(true);
    } catch (cause) {
      setError(errorMessage(cause, "Не удалось сохранить прогресс"));
    } finally {
      setSaving(false);
    }
  };

  if (isAccepted) {
    return (
      <Modal title="Ваш прогресс засчитан!" onClose={onClose} testId="progress-accepted">
        <Image
          src="/images/check-circle.svg"
          alt=""
          aria-hidden
          width={68}
          height={68}
          className="mx-auto size-[68px]"
        />
      </Modal>
    );
  }

  return (
    <Modal title="Мой прогресс" onClose={onClose} testId="progress-modal">
      <div className="flex flex-col gap-[24px]">
        {workout.exercises.map((exercise, index) => (
          <label key={exercise._id} className="flex flex-col gap-[10px]">
            <span className="text-[18px] leading-[1.2]">
              Сколько раз вы сделали {cleanExerciseName(exercise.name).toLowerCase()}?
            </span>
            <input
              type="number"
              min={0}
              inputMode="numeric"
              value={values[index]}
              onChange={(event) =>
                setValues((prev) =>
                  prev.map((value, position) => (position === index ? event.target.value : value)),
                )
              }
              className="h-[52px] w-full rounded-input border border-line px-[18px] text-[18px] focus:border-blue-primary focus:outline-none"
            />
          </label>
        ))}

        {error && (
          <p role="alert" className="text-[16px] text-red-600">
            {error}
          </p>
        )}

        <Button size="full" onClick={handleSave} disabled={isSaving}>
          {isSaving ? "Сохраняем…" : "Сохранить"}
        </Button>
      </div>
    </Modal>
  );
}
