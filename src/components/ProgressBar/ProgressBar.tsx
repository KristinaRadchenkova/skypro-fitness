import { clampPercent } from "@/lib/progress";

/**
 * Полоса прогресса из макета: трек #f7f7f7 высотой 6px, заливка #00c1ff, скругление 50px.
 * Ширину задаём в процентах — в макете это 120px из 300px при прогрессе 40%.
 */
export function ProgressBar({
  percent,
  className = "",
  label,
}: {
  percent: number;
  className?: string;
  label?: string;
}) {
  const value = clampPercent(percent);
  return (
    <div
      className={`h-[6px] w-full overflow-hidden rounded-chip bg-surface-chip ${className}`}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div
        className="h-full rounded-chip bg-blue-primary transition-[width] duration-300"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}
