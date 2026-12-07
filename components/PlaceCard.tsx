import Link from "next/link";
import type { Place } from "@/lib/types";
import { DEMO_BADGE_TEXT } from "@/lib/content";

export function PlaceCard({ place }: { place: Place }) {
  return (
    <article className="card-surface flex h-full flex-col p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="chip text-xs">{place.category_label}</span>
        <span className="demo-badge">{DEMO_BADGE_TEXT}</span>
      </div>
      <h3 className="text-lg font-semibold text-ural-900">{place.name}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-ural-600">{place.description}</p>
      <p className="mt-3 text-xs text-ural-500">{place.region.display_label}</p>
      <Link href={"/place/" + place.slug} className="mt-4 inline-flex min-h-10 items-center font-semibold text-copper-700 hover:text-copper-900">Подробнее <span aria-hidden="true" className="ml-1">→</span></Link>
    </article>
  );
}