import type { Place } from "@/lib/types";

export function SourceDisclosure({ place }: { place: Place }) {
  return <section className="card-surface p-5"><h2 className="text-lg font-semibold text-ural-900">Источники и проверка</h2><p className="mt-2 text-sm text-ural-600">{place.source_ids.length ? "Идентификаторы источников указаны в demo-записи, но сами первоисточники не подключены." : "Источники не указаны. Сведения не прошли фактическую проверку."}</p><p className="mt-2 text-xs text-ural-500">Последняя проверка: {place.last_verified_at ?? "не проводилась"}</p></section>;
}