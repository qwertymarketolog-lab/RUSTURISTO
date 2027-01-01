import Link from "next/link";
import { GlobalSearch } from "@/components/GlobalSearch";
import { CategoryTile } from "@/components/CategoryTile";
import { PlaceCard } from "@/components/PlaceCard";
import { NewsFeed } from "@/components/NewsFeed";
import {
  getArticles,
  getCategories,
  getFeaturedPlaces,
  getGeography,
  getPlaceCount,
  getPlaces,
  DEMO_BADGE_TEXT,
} from "@/lib/content";

export default function HomePage() {
  const categories = getCategories();
  const featured = getFeaturedPlaces();
  const places = getPlaces();
  const articles = getArticles();
  const geography = getGeography();

  return (
    <div className="container-shell space-y-10 py-6 md:py-10">
      {/* 1. Header + global search */}
      <section aria-labelledby="hero-heading" className="space-y-4">
        <GlobalSearch />

        {/* 2. Hero */}
        <div className="card-surface overflow-hidden">
          <div className="relative bg-gradient-to-br from-ural-800 to-ural-950 px-6 py-10 text-white md:px-10 md:py-14">
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-10 [background-image:repeating-linear-gradient(45deg,transparent_0_18px,rgba(233,168,111,0.6)_18px_36px)]"
            />
            <div className="relative max-w-2xl space-y-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-copper-300">
                Демонстрационный прототип · {geography.federal_subject}
              </p>
              <h1 id="hero-heading" className="text-3xl font-bold leading-tight md:text-5xl">
                Путешествуйте по России
              </h1>
              <p className="text-sm leading-relaxed text-ural-100 md:text-base">
                RusTuristo помогает находить места, маршруты и идеи для путешествий. Сейчас
                сервис работает в демонстрационном режиме: каталог заполнен{" "}
                {getPlaceCount()} синтетическими карточками для проверки интерфейса.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/catalog"
                  className="flex min-h-11 items-center rounded-xl bg-copper-500 px-6 text-base font-semibold text-white transition-colors hover:bg-copper-600"
                >
                  Открыть каталог
                </Link>
                <Link
                  href="/map"
                  className="flex min-h-11 items-center rounded-xl border border-ural-300/40 bg-white/10 px-6 text-base font-semibold text-white transition-colors hover:bg-white/20"
                >
                  Перейти к карте
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Thematic categories */}
      <section aria-labelledby="categories-heading" className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="categories-heading" className="text-xl font-bold text-ural-900 md:text-2xl">
            Тематические направления
          </h2>
          <Link href="/catalog" className="link-quiet">
            Все объекты каталога
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {categories.map((category) => (
            <CategoryTile
              key={category.id}
              category={category}
              isFlagship={category.id === "industrial_tourism"}
            />
          ))}
        </div>
      </section>

      {/* 4. Featured places (interface_seed.home_featured_place_ids) */}
      <section aria-labelledby="featured-heading" className="space-y-4">
        <h2 id="featured-heading" className="text-xl font-bold text-ural-900 md:text-2xl">
          Интересные объекты
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((place) => (
            <PlaceCard key={place.id} place={place} />
          ))}
        </div>
      </section>

      {/* 5. News and events feed */}
      <section aria-labelledby="feed-heading" className="space-y-4">
        <h2 id="feed-heading" className="text-xl font-bold text-ural-900 md:text-2xl">
          Новости и события
        </h2>
        <NewsFeed articles={articles} places={places} />
      </section>

      {/* 6. How to read the data */}
      <section aria-labelledby="reading-data-heading" className="card-surface p-6">
        <h2 id="reading-data-heading" className="mb-2 text-lg font-semibold text-ural-900">
          Как читать данные в этой версии
        </h2>
        <ul className="space-y-2 text-sm leading-relaxed text-ural-600">
          <li>
            Каждая карточка помечена бейджем «{DEMO_BADGE_TEXT}». Названия, описания и связи
            созданы для проверки интерфейса и не описывают реальные предложения.
          </li>
          <li>
            Цены, расписание, доступность, бронирование и безопасность не указаны — эти поля
            будут заполняться только после проверки первоисточников в будущих версиях.
          </li>
          <li>
            Для реальных данных каждая карточка будет показывать источник и дату проверки;
            сейчас весь набор синтетический, поэтому источник и даты отсутствуют.
          </li>
          <li>Карта не содержит точек: точные координаты демонстрационных объектов не заданы.</li>
        </ul>
      </section>
    </div>
  );
}
