import type { Place } from "@/lib/types";

export function PlaceStatusPanel({ place }: { place: Place }) {
  const rows = [
    ["Стоимость", place.price_status],
    ["Доступность", place.availability_status],
    ["Бронирование", place.booking_status],
    ["Безопасность", place.safety_status],
  ];
  return <section className="card-surface p-5" aria-labelledby="status-heading"><h2 id="status-heading" className="mb-3 text-lg font-semibold text-ural-900">Статус информации</h2><dl className="grid gap-3 sm:grid-cols-2">{rows.map(([label, value]) => <div key={label} className="rounded-lg bg-ural-50 p-3"><dt className="text-xs text-ural-500">{label}</dt><dd className="mt-1 text-sm font-medium text-ural-800">{value || "Не указано"}</dd></div>)}</dl><p className="mt-3 text-xs text-ural-500">Демонстрационная запись не подтверждает фактическую стоимость, доступность или условия.</p></section>;
}