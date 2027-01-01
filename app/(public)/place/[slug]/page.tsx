import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { DemoBanner } from "@/components/DemoBanner";
import { PlaceStatusPanel } from "@/components/PlaceStatusPanel";
import { SourceDisclosure } from "@/components/SourceDisclosure";
import { RelatedContent, type RelatedItem } from "@/components/RelatedContent";
import { categoryTone } from "@/components/visuals";
import {
  articlesForPlace,
  eventsForPlace,
  getCategories,
  getPlaceBySlug,
  getPlaces,
  DEMO_BADGE_TEXT,
  isValidCoordinates,
} from "@/lib/content";

interface PlacePageProps {
  params: { slug: string };
}

export function generateStaticParams() {
  return getPlaces().map((place) => ({ slug: place.slug }));
}

export function generateMetadata({ params }: PlacePageProps): Metadata {
  const place = getPlaceBySlug(params.slug);
  if (!place) return { title: "Объект не найден" };
  return {
    title: place.name,
    description: place.description,
  };
}

export default function PlacePage({ params }: PlacePageProps) {
  const place = getPlaceBySlug(params.slug);
  if (!place || place.publication_status !== "INTERNAL_DEMO" || !place.is_demo) {
    notFound();
  }

  const tone = categoryTone(place.primary_category_id);
  const category = getCategories().find((c) => c.id === place.primary_category_id);

  // Related content is resolved by IDs (reverse direction of the pack relations).
  const relatedItems: RelatedItem[] = articlesForPlace(place.id).map((article) => {
    const otherId = article.related_place_ids.find((id) => id !== place.id);
    const target = otherId ? getPlaces().find((p) => p.id === otherId) : undefined;
    const href = target ? `/place/${target.slug}` : "/catalog";
    return {
      kind: "article",
      title: article.title,
      summary: article.summary,
      href,
    };
  });

  for (const event of eventsForPlace(place.id)) {
    relatedItems.push({
      kind: "event",
      title: event.title,
      summary: event.description,
    });
  }

  return (
    <div className="container-shell max-w-4xl space-y-5 py-6 md:py-10">
      {/* 1. Breadcrumbs */}
      <nav aria-label="Хлебные крошки" className="text-sm text-ural-500">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link href="/" className="hover:text-copper-600">
              Главная
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/catalog" className="hover:text-copper-600">
              Каталог
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-medium text-ural-800">
            {place.name}
          </li>
        </ol>
      </nav>

      {/* 2. Persistent demo badge */}
      <DemoBanner />

      {/* 3. Title, category and subcategory */}
      <header className="space-y-3">
        <div
          className={`h-24 rounded-2xl bg-gradient-to-br ${tone.gradient} md:h-32`}
          aria-hidden="true"
        />
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-ural-900 md:text-4xl">{place.name}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/catalog?category=${place.primary_category_id}`} className="chip">
              {place.category_label}
            </Link>
            {place.subcategory && <span className="chip">{place.subcategory}</span>}
            <span className="chip">{place.place_type}</span>
          </div>
        </div>
      </header>

      {/* 4. Description and object type */}
      <section aria-labelledby="description-heading" className="card-surface p-5">
        <h2 id="description-heading" className="mb-2 text-lg font-semibold text-ural-900">
          Описание
        </h2>
        <p className="text-sm leading-relaxed text-ural-700 md:text-base">{place.description}</p>
        <p className="mt-3 rounded-lg bg-copper-50 p-3 text-xs leading-relaxed text-copper-900">
          {place.content_disclaimer} ({DEMO_BADGE_TEXT.toLowerCase()}).
        </p>
      </section>

      {/* 5. Geography: no address, no embedded map without valid coordinates. */}
      <section aria-labelledby="geography-heading" className="card-surface p-5">
        <h2 id="geography-heading" className="mb-2 text-lg font-semibold text-ural-900">
          География
        </h2>
        <p className="text-sm text-ural-700">
          Субъект РФ: {place.region.federal_subject}
          {place.region.locality ? `, ${place.region.locality}` : ""}
        </p>
        <p className="mt-1 text-sm text-ural-500">
          {isValidCoordinates(place.coordinates) || place.address
            ? place.region.display_label
            : "Точное место не задано — адрес и координаты отсутствуют в демонстрационной записи."}
        </p>
        {place.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {place.tags.map((tag) => (
              <Link key={tag} href={`/catalog?tag=${encodeURIComponent(tag)}`} className="chip text-xs">
                {tag}
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 6. Information fields (unknown ≠ confirmed) */}
      <PlaceStatusPanel place={place} />

      {/* 7. Related publications and events */}
      <RelatedContent items={relatedItems} />

      {/* 8. Sources */}
      <SourceDisclosure place={place} />

      {/* 9. Navigation-only CTAs */}
      <div className="flex flex-wrap gap-3 pt-2">
        <Link
          href="/catalog"
          className="flex min-h-11 items-center rounded-xl bg-ural-900 px-6 text-sm font-semibold text-white transition-colors hover:bg-ural-800"
        >
          Вернуться в каталог
        </Link>
        <Link
          href="/"
          className="flex min-h-11 items-center rounded-xl border border-ural-300 bg-white px-6 text-sm font-semibold text-ural-800 transition-colors hover:border-copper-300 hover:text-copper-600"
        >
          Показать другие категории
        </Link>
      </div>

      {category && (
        <p className="text-xs text-ural-400">
          Категория «{category.name}»: {category.description}. Промышленный туризм — флагманское
          направление RusTuristo.
        </p>
      )}
    </div>
  );
}
