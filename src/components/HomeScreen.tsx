"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { addCourse } from "@/lib/api";
import { useAuth } from "@/lib/auth/AuthContext";
import { Button } from "./Button";
import { CourseGrid } from "./CourseGrid";
import { Header } from "./Header";

/**
 * Главная страница (фрейм 15:896):
 * заголовок 60px, промо-бабл «Измени своё тело за полгода!», сетка курсов, кнопка «Наверх ↑».
 */
export function HomeScreen() {
  const { token, user, refreshUser } = useAuth();
  const router = useRouter();
  const [isBusy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const handleAdd = useCallback(
    async (courseId: string) => {
      // Гость не может добавить курс — уводим на вход (в макете кнопка ведёт в авторизацию).
      if (!token) {
        router.push("/login");
        return;
      }

      setBusy(true);
      setNotice(null);
      try {
        await addCourse(token, courseId);
        await refreshUser();
        setNotice("Курс добавлен в «Мой профиль»");
      } catch (cause) {
        setNotice(cause instanceof Error ? cause.message : "Не удалось добавить курс");
      } finally {
        setBusy(false);
      }
    },
    [token, refreshUser, router],
  );

  return (
    <div className="min-h-screen bg-surface-page">
      <Header />

      <main className="mx-auto w-full max-w-content px-4 pt-[40px] pb-[30px] sm:px-6 sm:pt-[45px] sm:pb-[100px] lg:px-0">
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
          <CourseGrid onAdd={handleAdd} isBusy={isBusy} />
        </div>

        <div className="mt-[24px] flex justify-end pr-[16px] sm:mt-[80px] sm:justify-center sm:pr-0">
          <Button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Наверх"
          >
            Наверх ↑
          </Button>
        </div>

        {user && (
          <p className="mt-[16px] text-center text-[14px] text-ink-muted">
            Вы вошли как {user.email}
          </p>
        )}
      </main>
    </div>
  );
}
