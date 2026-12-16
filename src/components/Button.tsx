import type { ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";

type Variant = "accent" | "outline";
/**
 * Размеры кнопок с макета (десктоп 1440 / мобилка 375):
 *  - md      — 52px высотой, px-26 py-16, 18px (десктоп-кнопки);
 *  - full    — то же на всю ширину (кнопки в карточках/модалках);
 *  - compact — «Войти» в шапке: 83×36 на мобиле (px-16 py-8) и 103×52 на десктопе;
 *  - menu    — «Выйти» в выпадающем меню профиля;
 *  - none    — без отступов и размера текста: всё задаёт className.
 */
type Size = "md" | "full" | "compact" | "menu" | "none";

const base =
  "inline-flex items-center justify-center rounded-pill leading-[1.1] transition-colors disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<Variant, string> = {
  accent: "bg-accent text-ink hover:bg-accent-dark",
  outline: "border border-ink text-ink hover:bg-surface-chip",
};

const sizes: Record<Size, string> = {
  md: "px-[26px] py-[16px] text-[18px]",
  full: "w-full px-[26px] py-[16px] text-[18px]",
  compact: "px-[16px] py-[8px] text-[18px] sm:px-[26px] sm:py-[16px]",
  menu: "w-full px-[18px] py-[10px] text-[16px]",
  none: "",
};

type CommonProps = {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
  className?: string;
};

export function Button({
  variant = "accent",
  size = "md",
  className = "",
  children,
  ...rest
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "accent",
  size = "md",
  className = "",
  children,
}: CommonProps & { href: string }) {
  return (
    <Link href={href} className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}>
      {children}
    </Link>
  );
}
