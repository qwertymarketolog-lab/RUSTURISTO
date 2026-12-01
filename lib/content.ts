/**
 * Typed adapter between data/demo/content-pack.v1.json and the UI.
 * The JSON pack is the single content source (docs/INTERFACE_SPEC.md §11);
 * catalog.json / news.json are earlier historical artifacts and are not read here.
 */
import packJson from "../data/demo/content-pack.v1.json";
import type {
  Article,
  Category,
  ContentPack,
  Coordinates,
  DemoEvent,
  Place,
} from "./types";

const pack = packJson as unknown as ContentPack;

// Integrity guard: the app must never silently render a non-demo dataset.
if (pack.dataset_status !== "DEMO_ONLY") {
  throw new Error("Unexpected dataset_status: the prototype only renders DEMO_ONLY data.");
}

/** Site-level demo disclaimer (required wording of the prototype rules). */
export const SITE_DISCLAIMER =
  "Демонстрационная версия. Информация об объектах, ценах, доступности и предложениях требует дополнительной проверки.";

export const DEMO_BADGE_TEXT =
  pack.interface_seed?.demo_badge_text ?? "ДЕМО — данные вымышлены";

export const MAP_EMPTY_STATE = pack.interface_seed?.map_empty_state ?? "";

export function getCategories(): Category[] {
  return [...pack.categories].sort((a, b) => a.sort_order - b.sort_order);
}

export function getCategoryById(id: string): Category | undefined {
  return pack.categories.find((c) => c.id === id);
}

export function getPlaces(): Place[] {
  // Only INTERNAL_DEMO + is_demo records are displayable (INTERFACE_SPEC §6).
  return pack.places
    .filter((p) => p.publication_status === "INTERNAL_DEMO" && p.is_demo)
    .sort((a, b) => a.display_priority - b.display_priority);
}

export function getPlaceById(id: string): Place | undefined {
  return pack.places.find((p) => p.id === id);
}

export function getPlaceBySlug(slug: string): Place | undefined {
  return pack.places.find((p) => p.slug === slug);
}

export function getArticles(): Article[] {
  return [...pack.articles].sort((a, b) => a.display_priority - b.display_priority);
}

export function getEvents(): DemoEvent[] {
  return pack.events;
}

/** Articles that reference the given place (ID-based relation, reverse direction). */
export function articlesForPlace(placeId: string): Article[] {
  return getArticles().filter((a) => a.related_place_ids.includes(placeId));
}

/** Demo events hosted at the given place. */
export function eventsForPlace(placeId: string): DemoEvent[] {
  return pack.events.filter((e) => e.venue_place_id === placeId);
}

export function getFeaturedPlaces(): Place[] {
  const ids = pack.interface_seed?.home_featured_place_ids ?? [];
  return ids
    .map((id) => getPlaceById(id))
    .filter(
      (p): p is Place =>
        p !== undefined && p.publication_status === "INTERNAL_DEMO" && p.is_demo,
    );
}

/** WGS84 range check; null/undefined or malformed coordinates are "no valid point". */
export function isValidCoordinates(c: Coordinates | null | undefined): c is Coordinates {
  return (
    c !== null &&
    c !== undefined &&
    typeof c.lat === "number" &&
    typeof c.lon === "number" &&
    Number.isFinite(c.lat) &&
    Number.isFinite(c.lon) &&
    c.lat >= -90 &&
    c.lat <= 90 &&
    c.lon >= -180 &&
    c.lon <= 180
  );
}

export function getPlacesWithValidCoordinates(): Place[] {
  return getPlaces().filter((p) => isValidCoordinates(p.coordinates));
}

export function getPlaceCount(): number {
  return getPlaces().length;
}

/** All unique thematic tags across places (for the tag filter). */
export function getAllTags(): string[] {
  const set = new Set<string>();
  for (const p of getPlaces()) {
    for (const t of p.tags) set.add(t);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, "ru"));
}

/** All unique place_type values (for the card-type filter). */
export function getAllPlaceTypes(): string[] {
  const set = new Set<string>();
  for (const p of getPlaces()) set.add(p.place_type);
  return Array.from(set).sort((a, b) => a.localeCompare(b, "ru"));
}

/**
 * Search across name, description, category label, subcategory and tags.
 * Case-insensitive, works for Cyrillic via toLowerCase.
 */
export function searchPlaces(places: Place[], query: string): Place[] {
  const q = query.trim().toLowerCase();
  if (!q) return places;
  return places.filter((p) => {
    const haystack = [
      p.name,
      p.description,
      p.category_label,
      p.subcategory ?? "",
      p.place_type,
      p.tags.join(" "),
    ]
      .join(" ")
      .toLowerCase();
    return q.split(/\s+/).every((token) => haystack.includes(token));
  });
}

export function getGeography(): ContentPack["geography"] {
  return pack.geography;
}
