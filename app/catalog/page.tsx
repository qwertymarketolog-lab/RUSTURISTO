import { Suspense } from "react";
import type { Metadata } from "next";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { getPlaces } from "@/lib/content";

export const metadata: Metadata = {
  title: "Каталог",
  description:
    "Каталог объектов RusTuristo (демонстрационный набор). Все карточки синтетические.",
};

export default function CatalogPage() {
  const places = getPlaces();

  return (
    <div className="container-shell py-6 md:py-10">
      <Suspense
        fallback={
          <p className="text-sm text-ural-500" role="status">
            Загружаем каталог…
          </p>
        }
      >
        <CatalogBrowser places={places} />
      </Suspense>
    </div>
  );
}
