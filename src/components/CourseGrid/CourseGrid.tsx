"use client";

import { useEffect, useState } from "react";
import type { Course } from "@/lib/api";
import { getCourses } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { CourseCard } from "@/components/CourseCard";

/**
 * Каталог курсов (фрейм 15:896): сетка карточек 3 в ряд, рабочая колонка 1160px.
 * Данные — GET /courses; карточка «+» добавляет курс через POST /users/me/courses.
 */
export function CourseGrid({
  onAdd,
  onRemove,
  selectedIds = [],
  isBusy,
}: {
  onAdd?: (id: string) => void;
  onRemove?: (id: string) => void;
  /** id курсов из user.selectedCourses — у них вместо «+» показывается «-». */
  selectedIds?: string[];
  isBusy?: boolean;
}) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    getCourses(controller.signal)
      .then((items) => {
        // Порядок карточек в макете задан полем order.
        setCourses([...items].sort((a, b) => a.order - b.order));
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setError(errorMessage(cause, "Не удалось загрузить курсы"));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  if (isLoading) {
    return <p className="py-[60px] text-[18px] text-ink-muted">Загружаем курсы…</p>;
  }

  if (error) {
    return (
      <p role="alert" className="py-[60px] text-[18px] text-red-600">
        {error}
      </p>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-[24px] sm:grid-cols-2 sm:gap-[40px] xl:grid-cols-3">
      {courses.map((course) => (
        <li key={course._id}>
          <CourseCard
            course={course}
            onAdd={onAdd}
            onRemove={onRemove}
            isSelected={selectedIds.includes(course._id)}
            isBusy={isBusy}
          />
        </li>
      ))}
    </ul>
  );
}
