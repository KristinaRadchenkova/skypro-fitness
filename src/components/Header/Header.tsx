"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import { Button, ButtonLink } from "@/components/Button";
import { Logo } from "@/components/Logo";
import { ChevronDownIcon, ProfileIcon } from "@/components/icons";
import { NavBar } from "@/components/NavBar";

/**
 * Шапка страниц.
 *
 * В макете два состояния: гость — кнопка «Войти» (фрейм 15:896),
 * авторизованный — аватар, имя и стрелка (фреймы 33:1846, 38:1317).
 * Пояснение к макету: «На странице “Мой профиль” пользователь должен иметь
 * возможность выйти из профиля» — выход живёт в этом выпадающем меню
 * и дублируется кнопкой в профиле.
 */
export function Header() {
  const { user, logout } = useAuth();
  const [isMenuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isMenuOpen) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isMenuOpen]);

  const loginName = user?.email.split("@")[0] ?? "";

  return (
    <header className="mx-auto flex w-full max-w-shell items-start justify-between gap-6 px-4 pt-[40px] sm:px-6 sm:pt-[50px]">
      <div className="flex flex-col gap-[15px]">
        <Logo />
        <p className="hidden text-[18px] text-ink opacity-50 sm:block">
          Онлайн-тренировки для занятий дома
        </p>
        {/* Строка навигации — дополнительная фича, в макете её нет. */}
        <NavBar />
      </div>

      {user ? (
        <div ref={menuRef} className="relative flex items-center gap-[15px] sm:-mt-[4px]">
          <button
            type="button"
            aria-expanded={isMenuOpen}
            aria-haspopup="menu"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex items-center gap-[10px] sm:gap-[16px]"
          >
            {/* Порядок как в макете (фрейм 38:1026): аватар 50px → имя 24px → стрелка 11px. */}
            <ProfileIcon className="size-[36px] shrink-0 sm:size-[50px]" />
            <span className="hidden text-[24px] text-ink sm:inline">{loginName}</span>
            <ChevronDownIcon
              className={`size-[8px] shrink-0 transition-transform sm:size-[11px] ${
                isMenuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {isMenuOpen && (
            <div
              role="menu"
              className="absolute top-[62px] right-0 z-20 w-[240px] rounded-[20px] bg-white p-[20px] shadow-card"
            >
              <p className="mb-[16px] truncate text-[14px] text-ink-muted">{user.email}</p>
              <Link
                href="/profile"
                role="menuitem"
                onClick={() => setMenuOpen(false)}
                className="block pb-[12px] text-[16px] hover:text-blue-primary"
              >
                Мой профиль
              </Link>
              <Button
                variant="outline"
                role="menuitem"
                size="menu"
                className="mt-[8px]"
                onClick={() => {
                  setMenuOpen(false);
                  logout();
                }}
              >
                Выйти
              </Button>
            </div>
          )}
        </div>
      ) : (
        <ButtonLink href="/login" size="compact" className="shrink-0">
          Войти
        </ButtonLink>
      )}
    </header>
  );
}
