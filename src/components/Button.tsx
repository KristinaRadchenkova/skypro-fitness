import type { ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";

type Variant = "accent" | "outline";
type Size = "md" | "full";

const base =
  "inline-flex items-center justify-center rounded-pill px-[26px] py-[16px] text-[18px] leading-[1.1] transition-colors disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<Variant, string> = {
  accent: "bg-accent text-ink hover:bg-accent-dark",
  outline: "border border-ink text-ink hover:bg-surface-chip",
};

const sizes: Record<Size, string> = {
  md: "",
  full: "w-full",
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
