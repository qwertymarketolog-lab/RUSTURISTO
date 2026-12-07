import Link from "next/link";
import type { Place } from "@/lib/types";
import { isValidCoordinates } from "@/lib/content";

export function MapScreen({ places }: { places: Place[] }) {
  const located = places.filter((place) => isValidCoordinates(place.coordinates));
  return (
    <section className="space-y-5">
      <header><p className="demo-badge">КАРТА · ДЕМО</p><h1 className="mt-3 text-3xl font-bold text-ural-900">Карта объектов</h1><p className="mt-2 text-sm text-ural-600">Маркеры отображаются только при наличии корректных координат.</p></header>
      {located.length === 0 ? <div className="card-surface p-6"><div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-ural-300 bg-ural-50 p-6 text-center"><span className="text-3xl" aria-hidden="true">⌖</span><h2 className="mt-3 font-semibold text-ural-900">Координаты не заданы</h2><p className="mt-2 max-w-xl text-sm text-ural-600">На демонстрационной карте нет подтверждённых точек. Ни один объект не будет размещён на карте приблизительно или по вымышленным координатам.</p></div></div> : <div className="card-surface p-5"><p className="text-sm text-ural-700">Объектов с координатами: {located.length}</p><ul className="mt-3 space-y-2">{located.map((place) => <li key={place.id}><Link href={"/place/" + place.slug} className="text-sm font-medium text-copper-700">{place.name}</Link></li>)}</ul></div>}
      <section><h2 className="mb-3 text-lg font-semibold text-ural-900">Список объектов</h2><ul className="grid gap-3 sm:grid-cols-2">{places.map((place) => <li key={place.id} className="card-surface p-4"><Link href={"/place/" + place.slug} className="font-semibold text-ural-900 hover:text-copper-700">{place.name}</Link><p className="mt-1 text-xs text-ural-500">{isValidCoordinates(place.coordinates) ? "Координаты указаны в DEMO-записи" : "Точное расположение не задано"}</p></li>)}</ul></section>
    </section>
  );
}