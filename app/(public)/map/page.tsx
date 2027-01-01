import type { Metadata } from "next";
import { MapScreen } from "@/components/MapScreen";
import { getPlaces } from "@/lib/content";

export const metadata: Metadata = {
  title: "Карта",
  description:
    "Карта Свердловской области с демонстрационными объектами RusTuristo. Точные координаты не заданы.",
};

export default function MapPage() {
  const places = getPlaces();

  return (
    <div className="container-shell py-6 md:py-10">
      <MapScreen places={places} />
    </div>
  );
}
