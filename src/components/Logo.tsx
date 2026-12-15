import Image from "next/image";
import Link from "next/link";

/**
 * Логотип из макета: знак (два треугольника) + начертание SkyFitnessPro.
 * Размеры взяты из фрейма 38:717: контейнер 220×35, знак 28.9×20, текст 182.9×28.56.
 */
export function Logo() {
  return (
    <Link href="/" aria-label="SkyFitnessPro — на главную" className="flex h-[35px] w-[220px]">
      <span className="relative block h-[35px] w-[220px]">
        <Image
          src="/images/skyfitnesspro.svg"
          alt="SkyFitnessPro"
          width={183}
          height={29}
          className="absolute top-[6.72px] left-[39.12px] h-[28.56px] w-[182.958px]"
          priority
        />
        <Image
          src="/images/logo.svg"
          alt=""
          aria-hidden
          width={29}
          height={20}
          className="absolute top-[9px] left-[9.1px] h-[20px] w-[28.903px]"
          priority
        />
      </span>
    </Link>
  );
}
