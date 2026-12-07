import Link from "next/link";
import type { Article, Place } from "@/lib/types";

export function NewsFeed({ articles, places }: { articles: Article[]; places: Place[] }) {
  if (!articles.length) return <p className="card-surface p-5 text-sm text-ural-600">Демонстрационных публикаций пока нет.</p>;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {articles.map((article) => {
        const related = places.find((place) => article.related_place_ids.includes(place.id));
        return (
          <article key={article.id} className="card-surface p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-copper-700">ДЕМО · {article.article_type}</p>
            <h3 className="mt-2 text-base font-semibold text-ural-900">{article.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ural-600">{article.summary}</p>
            {related && <Link href={"/place/" + related.slug} className="mt-3 inline-block text-sm font-medium text-copper-700">Связанный объект: {related.name}</Link>}
          </article>
        );
      })}
    </div>
  );
}