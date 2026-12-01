import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: {
    default: "RusTuristo — демонстрационный прототип",
    template: "%s · RusTuristo (демо)",
  },
  description:
    "RusTuristo помогает находить места, маршруты и идеи для путешествий по России. Это демонстрационная версия прототипа: все данные синтетические.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
