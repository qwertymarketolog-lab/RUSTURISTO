import Link from "next/link";
import type { DemoTrip } from "@/features/account/trips/model";

export function TripsList({ trips }: { trips: DemoTrip[] }) {
  return (
    <div className="rt-c1-card-grid">
      {trips.map((trip) => (
        <article className="rt-c1-panel" key={trip.id}>
          <span className="rt-c1-status">ДЕМО · ЧЕРНОВИК</span>
          <h2>{trip.title}</h2>
          <p>{trip.destination || "Направление не указано"}</p>
          <small>{trip.startDate || "Дата не указана"} · {trip.items.length} объектов</small>
          <Link className="rt-c1-text-link" href={"/account/trips/" + trip.id}>Открыть поездку →</Link>
        </article>
      ))}
    </div>
  );
}
