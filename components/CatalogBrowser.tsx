"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Place } from "@/lib/types";
import { PlaceCard } from "@/components/PlaceCard";

export function CatalogBrowser({ places }: { places: Place[] }) {
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [category, setCategory] = useState(params.get("category") ?? "all");
  const categories = Array.from(new Map(places.map((place) => [place.primary_category_id, place.category_label] as const)).entries());
  const filtered = useMemo(() => places.filter((place) => {
    const text = [place.name, place.description, place.category_label, place.tags.join(" ")].join(" ").toLocaleLowerCase("ru");
    return (!query.trim() || text.includes(query.trim().toLocaleLowerCase("ru"))) && (category === "all" || place.primary_category_id === category);
  }), [places, query, category]);

  return (
    <section className="space-y-6">
      <header><p className="demo-badge">ДЕМО-КАТАЛОГ</p><h1 className="mt-3 text-3xl font-bold text-ural-900">Каталог путешествий</h1><p className="mt-2 text-sm text-ural-600">Все записи синтетические. Адреса, цены и доступность не подтверждены.</p></header>
      <div className="grid gap-3 rounded-2xl border border-ural-200 bg-white p-4 sm:grid-cols-[1fr_240px]">
        <label className="block text-sm font-medium text-ural-700">Поиск<input value={query} onChange={(event) => setQuery(event.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-ural-200 px-3" placeholder="Название, описание или тег" /></label>
        <label className="block text-sm font-medium text-ural-700">Категория<select value={category} onChange={(event) => setCategory(event.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-ural-200 px-3"><option value="all">Все категории</option>{categories.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
      </div>
      <p className="text-sm text-ural-500" aria-live="polite">Найдено: {filtered.length}</p>
      {filtered.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{filtered.map((place) => <PlaceCard key={place.id} place={place} />)}</div> : <div className="card-surface p-8 text-center"><h2 className="font-semibold text-ural-900">Ничего не найдено</h2><p className="mt-2 text-sm text-ural-600">Измените запрос или сбросьте фильтр.</p><button onClick={() => { setQuery(""); setCategory("all"); }} className="mt-4 rounded-lg bg-ural-800 px-4 py-2 text-sm font-semibold text-white">Сбросить фильтры</button></div>}
    </section>
  );
}