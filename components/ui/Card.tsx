import type { HTMLAttributes } from "react";

export type CardProps = HTMLAttributes<HTMLElement> & { as?: "article" | "section" | "div" };

export function Card({ as: Component = "article", className = "", ...props }: CardProps) {
  return <Component className={["rounded-rt-lg border border-border bg-surface p-5 shadow-sm", className].filter(Boolean).join(" ")} {...props} />;
}
