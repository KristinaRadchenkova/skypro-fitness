import Image from "next/image";
import { Button } from "@/components/Button";

/** Пропсы CTA-блока страницы курса. */
type Props = {
  isOwned: boolean;
  ctaLabel: string;
  isBusy: boolean;
  notice: string | null;
  error: string | null;
  onAdd: () => void;
  onOpenPicker: () => void;
};

/**
 * Нижний CTA-баннер курса: «Начните путь к новому телу» + список преимуществ + кнопка.
 *
 * Декор — из макета:
 *   • мобилка (фрейм 47:2983): Group 1597880552 / Group 1597880503 — зелёная линия
 *     (cta-ring-mobile.svg, 474.9×372.3) и атлет (cta-man.png) ЗА карточкой; группа
 *     выступает над ней на 265px и уходит влево на 70px за край;
 *   • десктоп (фрейм 29:1050): та же линия 1160×545 внутри карточки (по её маске)
 *     и атлет 635×635 поверх карточки, заходя за её верхний край на 120px.
 *
 * Отступ сверху как в макете: 156px на мобиле (115→1633 при конце блока 1477),
 * 102px на десктопе — в этот зазор и выступает декор. С учётом gap-[40px]/[60px]
 * у родителя. До xl держим мобильное расстояние 156px: mt 96px при gap 60px,
 * чтобы на промежуточных ширинах блоки не сближались.
 */
export function CourseCta({
  isOwned,
  ctaLabel,
  isBusy,
  notice,
  error,
  onAdd,
  onOpenPicker,
}: Props) {
  return (
    <section className="relative mt-[116px] sm:mt-[96px] xl:mt-[42px]">
      {/* Мобильный декор — под карточкой */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-[-265px] left-[-70px] z-0 h-[455px] w-[482px] xl:hidden"
      >
        <Image
          src="/images/cta-ring-mobile.svg"
          alt=""
          width={475}
          height={372}
          className="absolute top-[86px] left-0 h-[372px] w-[475px]"
        />
        <Image
          src="/images/cta-man.png"
          alt=""
          width={520}
          height={547}
          unoptimized
          className="absolute top-[30px] left-[179px] h-[364px] w-[352px]"
        />
      </div>

      <div className="relative z-10 overflow-hidden rounded-card bg-white p-[30px] shadow-card sm:p-[40px]">
        <Image
          src="/images/cta-ring-desktop.svg"
          alt=""
          aria-hidden
          width={1160}
          height={545}
          className="pointer-events-none absolute top-0 left-0 hidden h-auto w-full xl:block"
        />
        {/* Чёрный штрих у плеча атлета — Vector 6094 из макета (фрейм 29:1050):
            вектор 31:1373, 50×42.5 в точке (872, 1198.6) фрейма, т.е. относительно
            карточки left=729 top=29; сам SVG 54×46.3 с выходом за габарит узла. */}
        <Image
          src="/images/cta-stroke.svg"
          alt=""
          aria-hidden
          width={54}
          height={46}
          className="pointer-events-none absolute top-[29px] left-[729px] hidden h-[46px] w-[54px] xl:block"
        />
        <div className="relative z-10 flex max-w-[437px] flex-col gap-[28px]">
          <h2 className="text-[32px] leading-[1.1] font-medium sm:text-[60px]">
            Начните путь
            <br />к новому телу
          </h2>
          <ul className="list-disc space-y-[9px] pl-[24px] text-[18px] text-ink opacity-60 sm:text-[24px]">
            <li>проработка всех групп мышц</li>
            <li>тренировка суставов</li>
            <li>улучшение циркуляции крови</li>
            <li>упражнения заряжают бодростью</li>
            <li>помогают противостоять стрессам</li>
          </ul>

          {isOwned ? (
            <Button
              onClick={onOpenPicker}
              size="none"
              className="w-full px-[26px] py-[16px] text-[16px] sm:text-[18px]"
            >
              {ctaLabel}
            </Button>
          ) : (
            <Button
              onClick={onAdd}
              disabled={isBusy}
              size="none"
              className="w-full px-[26px] py-[16px] text-[16px] sm:text-[18px]"
            >
              {isBusy ? "Добавляем…" : ctaLabel}
            </Button>
          )}

          {notice && (
            <p role="status" className="text-[16px] text-ink-soft">
              {notice}
            </p>
          )}
          {error && (
            <p role="alert" className="text-[16px] text-red-600">
              {error}
            </p>
          )}
        </div>
      </div>

      {/* Десктопный атлет — поверх карточки.
          Геометрия из Figma (фрейм 29:1050, узел 31:1366): картинка 1024×1024 стоит
          квадратом 604.5 на (699.0, 1049.4), сама фигура внутри неё — 79%×83%,
          т.е. на странице (766.3, 1098.4) размером 478×503. По рендер-сверке
          (силуэт + IoU с макетом) фигура встаёт точно при left=652 top=-56
          относительно карточки. */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-[-56px] left-[652px] z-20 hidden h-[503px] w-[478px] xl:block"
      >
        <Image
          src="/images/cta-man.png"
          alt=""
          fill
          unoptimized
          sizes="635px"
          className="object-contain"
        />
      </div>
    </section>
  );
}
