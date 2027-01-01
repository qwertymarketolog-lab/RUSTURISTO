import type { ReactNode } from "react";

export type EmptyStateProps = {
  title: string;
  description?: string;
  action?: ReactNode;
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <section className="flex flex-col items-center justify-center rounded-rt-lg border border-dashed border-border bg-surface-muted/60 px-6 py-12 text-center" aria-live="polite">
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
      {description && <p className="mt-2 max-w-md text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </section>
  );
}
