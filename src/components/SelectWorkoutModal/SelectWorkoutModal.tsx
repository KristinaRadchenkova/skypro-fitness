"use client";

import { useState } from "react";
import type { Workout } from "@/lib/api";
import { Button } from "@/components/Button";
import { CheckIcon } from "@/components/icons";
import { splitWorkoutName } from "@/lib/format";
import { Modal } from "@/components/Modal";

/**
 * Модальное окно выбора тренировки (фрейм 38:2121):
 * заголовок «Выберите тренировку», список с радио-отметками, кнопка «Начать».
 */
export function SelectWorkoutModal({
  workouts,
  isLoading = false,
  error = null,
  onClose,
  onStart,
}: {
  workouts: Workout[];
  isLoading?: boolean;
  error?: string | null;
  onClose: () => void;
  onStart: (workoutId: string) => void;
}) {
  // Выбор по умолчанию — первый урок. Храним только явный выбор пользователя,
  // иначе при загрузке списка после открытия модалки selected так и остаётся null
  // и кнопка «Начать» залипает в disabled.
  const [picked, setPicked] = useState<string | null>(null);
  const selected = picked ?? workouts[0]?._id ?? null;

  return (
    <Modal title="Выберите тренировку" onClose={onClose} testId="select-workout" wide dense>
      <div className="flex flex-col gap-[24px]">
        {isLoading && <p className="text-[18px] text-ink-muted">Загружаем тренировки…</p>}

        {error && (
          <p role="alert" className="text-[16px] text-red-600">
            {error}
          </p>
        )}

        {!isLoading && !error && workouts.length === 0 && (
          <p className="text-[18px] text-ink-muted">В этом курсе пока нет тренировок.</p>
        )}

        <ul className="flex flex-col divide-y divide-line">
          {workouts.map((workout) => {
            const isSelected = workout._id === selected;
            const { title, subtitle } = splitWorkoutName(workout.name);

            return (
              <li key={workout._id}>
                <label className="flex cursor-pointer items-start gap-[16px] py-[14px]">
                  <input
                    type="radio"
                    name="workout"
                    value={workout._id}
                    checked={isSelected}
                    onChange={() => setPicked(workout._id)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden
                    className={`mt-[2px] flex size-[24px] shrink-0 items-center justify-center rounded-full border ${
                      isSelected ? "border-accent bg-accent text-ink" : "border-ink"
                    }`}
                  >
                    {isSelected && <CheckIcon className="size-[14px]" />}
                  </span>
                  <span className="flex flex-col gap-[4px]">
                    <span className="text-[20px] text-ink">{title}</span>
                    {subtitle && <span className="text-[14px] text-ink-muted">{subtitle}</span>}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>

        <Button size="full" disabled={!selected} onClick={() => selected && onStart(selected)}>
          Начать
        </Button>
      </div>
    </Modal>
  );
}
