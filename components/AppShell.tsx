import Link from "next/link";
import type { ReactNode } from "react";

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas text-foreground">
      <header className="border-b border-border bg-surface">
        <div className="container-shell flex min-h-16 items-center justify-between gap-4">
          <Link href="/" className="text-lg font-bold tracking-tight text-primary">
            RusTuristo
          </Link>
          <nav aria-label="Основная навигация" className="flex flex-wrap items-center gap-4 text-sm font-medium text-foreground">
            <Link href="/catalog" className="transition-colors hover:text-primary">Каталог</Link>
            <Link href="/map" className="transition-colors hover:text-primary">Карта</Link>
            <Link href="/account" className="transition-colors hover:text-primary">Кабинет туриста</Link>
            <Link href="/partner" className="transition-colors hover:text-primary">Партнёрам</Link>
          </nav>
        </div>
      </header>
      <div className="border-b border-border bg-surface-muted">
        <div className="container-shell py-2 text-xs font-semibold text-muted">
          ДЕМО — данные вымышлены · Все действия в этой версии демонстрационные.
        </div>
      </div>
      <main>{children}</main>
      <footer className="mt-12 border-t border-border bg-surface">
        <div className="container-shell py-6 text-xs text-muted">
          RusTuristo · демонстрационный прототип. Данные синтетические.
        </div>
      </footer>
    </div>
  );
}
