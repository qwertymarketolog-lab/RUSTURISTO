"use client";

import { useEffect, type ReactNode } from "react";
import { Button } from "./Button";

export type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
};

export function Modal({ open, onClose, title, description, children }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="rt-modal-title" aria-describedby={description ? "rt-modal-description" : undefined} className="w-full max-w-lg rounded-rt-xl border border-border bg-surface p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div><h2 id="rt-modal-title" className="text-lg font-semibold text-foreground">{title}</h2>{description && <p id="rt-modal-description" className="mt-1 text-sm text-muted">{description}</p>}</div>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Закрыть диалог">Закрыть</Button>
        </div>
        {children}
      </section>
    </div>
  );
}
