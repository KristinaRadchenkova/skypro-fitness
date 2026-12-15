import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth/AuthContext";

const roboto = Roboto({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600"],
  variable: "--font-roboto",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SkyFitnessPro — онлайн-тренировки для занятий дома",
  description:
    "Онлайн-тренировки для занятий дома: йога, стретчинг, фитнес, степ-аэробика и бодифлекс. Выберите курс, следите за прогрессом.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={roboto.variable}>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
