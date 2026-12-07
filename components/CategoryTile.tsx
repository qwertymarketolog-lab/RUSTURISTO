import Link from "next/link";
import type { Category } from "@/lib/types";

export function CategoryTile({ category, isFlagship = false }: { category: Category; isFlagship?: boolean }) {
  return (
    <Link href={"/catalog?category=" + encodeURIComponent(category.id)} className="card-surface block p-5 transition hover:-translate-y-0.5 hover:border-copper-300">
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-ural-900">{category.name}</span>
        {isFlagship && <span className="demo-badge">Флагман</span>}
      </div>
      <p className="text-sm leading-relaxed text-ural-600">{category.description}</p>
    </Link>
  );
}