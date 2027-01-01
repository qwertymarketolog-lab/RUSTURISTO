import Link from "next/link";
import type { ReactNode } from "react";

export function PartnerShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas text-foreground">
      <header className="border-b border-border bg-surface">
        <div className="container-shell flex min-h-16 items-center justify-between gap-4">
          <Link href="/partner" className="text-lg font-bold tracking-tight text-primary">
            RusTuristo <span className="font-medium text-muted">· Партнёрам</span>
          </Link>
          <nav aria-label="Навигация партнёра" className="flex items-center gap-4 text-sm font-medium">
            <Link href="/" className="text-muted transition-colors hover:text-primary">На главную</Link>
            <span className="rounded-md border border-border bg-surface-muted px-2 py-1 text-xs text-muted">DEMO</span>
          </nav>
        </div>
      </header>
      <main className="container-shell py-8 md:py-12">{children}</main>
    </div>
  );
}
