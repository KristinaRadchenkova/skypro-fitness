"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Строка навигации под логотипом — дополнительная фича (в макете её нет).
 *
 * Зачем: с любой страницы можно вернуться в каталог или открыть профиль,
 * не сворачивая в выпадающее меню аватара.
 * Активный раздел подсвечивается и помечается aria-current="page".
 */
export function NavBar({ className = "" }: { className?: string }) {
  const pathname = usePathname() ?? "";

  const links = [
    { href: "/", label: "Главная" },
    { href: "/profile", label: "Мой профиль" },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" || pathname.startsWith("/courses") : pathname === href;

  return (
    <nav aria-label="Основная навигация" className={`mt-[20px] ${className}`}>
      <ul className="flex flex-wrap items-center gap-x-[24px] gap-y-[8px]">
        {links.map((link) => {
          const active = isActive(link.href);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`text-[16px] leading-[1.1] transition-colors hover:text-ink ${
                  active
                    ? "font-medium text-ink underline decoration-accent-dark decoration-2 underline-offset-[4px]"
                    : "text-ink-muted"
                }`}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
