"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/account")) return <>{children}</>;

  return (
    <div className="min-h-screen">
      <header className="border-b border-ural-200 bg-white">
        <div className="container-shell flex min-h-16 items-center justify-between gap-4">
          <Link href="/" className="text-lg font-bold tracking-tight text-ural-900">RusTuristo</Link>
          <nav aria-label="Основная навигация" className="flex flex-wrap items-center gap-4 text-sm font-medium text-ural-700">
            <Link href="/catalog" className="hover:text-copper-600">Каталог</Link>
            <Link href="/map" className="hover:text-copper-600">Карта</Link>
            <Link href="/account" className="hover:text-copper-600">Кабинет туриста</Link>
          </nav>
        </div>
      </header>
      <div className="border-b border-copper-200 bg-copper-50"><div className="container-shell py-2 text-xs font-semibold text-copper-900">ДЕМО — данные вымышлены · Все действия в этой версии демонстрационные.</div></div>
      <main>{children}</main>
      <footer className="mt-12 border-t border-ural-200 bg-white">
        <div className="container-shell py-6 text-xs text-ural-500">RusTuristo · демонстрационный прототип. Данные синтетические.</div>
      </footer>
    </div>
  );
}