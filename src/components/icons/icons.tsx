/**
 * Иконки интерфейса. Оригинальные SVG из макета используются там, где они есть
 * (логотип, календарь, часы, сигнал, плюс/минус в круге, аватар, стрелка профиля);
 * остальные — минимальные линейные иконки того же веса.
 */

type IconProps = {
  className?: string;
};

export function CalendarIcon({ className = "size-[18px]" }: IconProps) {
  return (
    <svg viewBox="0 0 18 18" fill="none" className={className} aria-hidden>
      <rect
        x="2"
        y="3.5"
        width="14"
        height="12.5"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path d="M2 7.5h14" stroke="currentColor" strokeWidth="1.2" />
      <path d="M6 2v3M12 2v3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function ClockIcon({ className = "size-[18px]" }: IconProps) {
  return (
    <svg viewBox="0 0 18 18" fill="none" className={className} aria-hidden>
      <circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.2" />
      <path d="M9 5.5V9l2.5 1.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function SignalIcon({ className = "size-[18px]" }: IconProps) {
  return (
    <svg viewBox="0 0 18 18" fill="none" className={className} aria-hidden>
      <rect x="2" y="11" width="2.6" height="5" rx="1" fill="currentColor" />
      <rect x="6.4" y="8" width="2.6" height="8" rx="1" fill="currentColor" />
      <rect x="10.8" y="5" width="2.6" height="11" rx="1" fill="currentColor" />
      <rect x="15.2" y="2" width="2.6" height="14" rx="1" fill="currentColor" opacity="0.3" />
    </svg>
  );
}

/** Знак «+»/«−» в белом круге: цвет знака совпадает с цветом карточки курса (knockout, как в макете). */
export function PlusCircleIcon({
  className = "size-8",
  color = "#202020",
}: IconProps & { color?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden>
      <circle cx="16" cy="16" r="15" fill="white" />
      <path d="M16 10v12M10 16h12" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function MinusCircleIcon({
  className = "size-8",
  color = "#202020",
}: IconProps & { color?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden>
      <circle cx="16" cy="16" r="15" fill="white" />
      <path d="M10 16h12" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function ProfileIcon({ className = "size-[50px]" }: IconProps) {
  return (
    <svg viewBox="0 0 50 50" fill="none" className={className} aria-hidden>
      <circle cx="25" cy="25" r="25" fill="#d9d9d9" />
      <circle cx="25" cy="19" r="7" fill="white" />
      <path d="M11 42c2.2-7.4 7.6-11 14-11s11.8 3.6 14 11" fill="white" />
    </svg>
  );
}

export function ChevronDownIcon({ className = "size-[11px]" }: IconProps) {
  return (
    <svg viewBox="0 0 12 12" fill="none" className={className} aria-hidden>
      <path
        d="M2.5 4.5 6 8l3.5-3.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SparkleIcon({ className = "size-[26px]" }: IconProps) {
  return (
    <svg viewBox="0 0 26 26" fill="none" className={className} aria-hidden>
      <path
        d="M13 1.5c.9 5.4 6.1 10.6 11.5 11.5C19.1 13.9 13.9 19.1 13 24.5 12.1 19.1 6.9 13.9 1.5 13 6.9 12.1 12.1 6.9 13 1.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function PlayIcon({ className = "size-[156px]" }: IconProps) {
  return (
    <svg viewBox="0 0 156 156" fill="none" className={className} aria-hidden>
      <circle cx="78" cy="78" r="78" fill="black" fillOpacity="0.4" />
      <path d="M62 50l44 28-44 28V50Z" fill="white" />
    </svg>
  );
}

export function PlusIcon({ className = "size-4" }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function CheckIcon({ className = "size-4" }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden>
      <path
        d="m2.5 8.5 3.5 3.5 7.5-8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
