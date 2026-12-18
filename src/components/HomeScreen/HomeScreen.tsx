"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { addCourse, removeCourse } from "@/lib/api";
import { errorMessage } from "@/lib/errors";
import { useAuth } from "@/lib/auth/AuthContext";
import { AuthModal } from "@/components/AuthModal";
import { CourseGrid } from "@/components/CourseGrid";
import { Header } from "@/components/Header";
import { ScrollTop } from "@/components/ScrollTop";

/**
 * Главная страница (фрейм 15:896):
 * заголовок 60px, промо-бабл «Измени своё тело за полгода!», сетка курсов, кнопка «Наверх ↑».
 */
export function HomeScreen() {
  const { token, user, refreshUser } = useAuth();
  const router = useRouter();
  const [isBusy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  // Гость нажимает «+» — показываем окно входа (фрейм 38:716) вместо перехода на /login.
  const [isAuthOpen, setAuthOpen] = useState(false);
  const [pendingCourseId, setPendingCourseId] = useState<string | null>(null);

  /** Добавление курса с готовым токеном — вызывается и по клику, и после входа в модалке. */
  const addWithToken = useCallback(
    async (courseId: string, authToken: string) => {
      setBusy(true);
      setNotice(null);
      try {
        await addCourse(authToken, courseId);
        await refreshUser(authToken);
        setNotice("Курс добавлен в «Мой профиль»");
      } catch (cause) {
        setNotice(errorMessage(cause, "Не удалось добавить курс"));
      } finally {
        setBusy(false);
      }
    },
    [refreshUser],
  );

  const handleAdd = useCallback(
    async (courseId: string) => {
      // Гость не может добавить курс — открываем модальное окно входа,
      // а выбранный курс запоминаем, чтобы добавить его сразу после авторизации.
      if (!token) {
        setPendingCourseId(courseId);
        setAuthOpen(true);
        return;
      }

      await addWithToken(courseId, token);
    },
    [token, addWithToken],
  );

  const handleRemove = useCallback(
    async (courseId: string) => {
      if (!token) {
        router.push("/login");
        return;
      }

      setBusy(true);
      setNotice(null);
      try {
        await removeCourse(token, courseId);
        await refreshUser();
        setNotice("Курс убран из «Моего профиля»");
      } catch (cause) {
        setNotice(errorMessage(cause, "Не удалось убрать курс"));
      } finally {
        setBusy(false);
      }
    },
    [token, refreshUser, router],
  );

  return (
    <div className="min-h-screen bg-surface-page">
      <Header />

      <main className="mx-auto w-full max-w-shell px-4 pt-[40px] pb-[30px] sm:px-6 sm:pt-[60px] sm:pb-[81px]">
        <div className="relative">
          <h1 className="w-full max-w-[947px] text-[32px] leading-[1.1] font-medium sm:text-[52px] sm:leading-none xl:text-[60px]">
            Начните заниматься спортом <br className="hidden xl:block" />и улучшите качество жизни
          </h1>

          {/* В макете бабл стоит поверх правого края заголовка (left 1011 при ширине текста 947). */}
          <div className="pointer-events-none absolute top-0 right-0 hidden shrink-0 xl:block">
            <p className="relative rounded-[5px] bg-accent px-[20px] py-[16px] text-[32px] leading-[1.1] text-ink-soft">
              Измени своё
              <br />
              тело за полгода!
              <span
                aria-hidden
                className="absolute bottom-[-18px] left-[117px] size-0 border-x-[15px] border-t-[18px] border-x-transparent border-t-accent"
              />
            </p>
          </div>
        </div>

        {notice && (
          <p role="status" className="mt-[24px] text-[16px] text-ink-soft">
            {notice}
          </p>
        )}

        <div className="mt-[34px] sm:mt-[50px]">
          <CourseGrid
            onAdd={handleAdd}
            onRemove={handleRemove}
            selectedIds={user?.selectedCourses ?? []}
            isBusy={isBusy}
          />
        </div>

        <ScrollTop />
      </main>

      {isAuthOpen && (
        <AuthModal
          onClose={() => {
            setAuthOpen(false);
            setPendingCourseId(null);
          }}
          onSuccess={(authToken) => {
            // login() отдаёт готовый токен — добавляем курс сразу, не дожидаясь
            // перерисовки контекста, иначе замыкание handleAdd держит token = null.
            setAuthOpen(false);
            const courseId = pendingCourseId;
            setPendingCourseId(null);
            if (courseId) void addWithToken(courseId, authToken);
          }}
        />
      )}
    </div>
  );
}
