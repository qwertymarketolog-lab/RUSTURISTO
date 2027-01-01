import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "RusTuristo — демонстрационный прототип",
    template: "%s · RusTuristo (демо)",
  },
  description:
    "RusTuristo помогает находить места, маршруты и идеи для путешествий по России. Это демонстрационная версия: все данные синтетические.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="min-h-screen bg-canvas font-sans text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
