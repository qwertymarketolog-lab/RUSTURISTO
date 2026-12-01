/**
 * TypeScript types for the RusTuristo demo content pack.
 * Source of truth: data/demo/content-pack.v1.json (see docs/DATA_FOUNDATION.md §14).
 * `null` means "value not provided"; an empty array means "no relations".
 */

export type RecordStatus = "DEMO" | "DRAFT" | "VERIFIED" | "NEEDS_REVIEW" | "ARCHIVED";
export type PublicationStatus = "INTERNAL_DEMO" | "UNPUBLISHED" | "PUBLISHED" | "SUSPENDED";

export interface Category {
  id: string;
  name: string;
  description: string;
  sort_order: number;
  is_demo: boolean;
}

export interface Coordinates {
  lat: number;
  lon: number;
}

export interface PlaceRegion {
  country: string;
  federal_subject: string;
  locality: string | null;
  display_label: string;
}

export interface Place {
  id: string;
  entity_type: "PLACE";
  record_status: RecordStatus;
  publication_status: PublicationStatus;
  is_demo: boolean;
  name: string;
  slug: string;
  primary_category_id: string;
  category_label: string;
  subcategory: string | null;
  description: string;
  content_disclaimer: string;
  region: PlaceRegion;
  address: string | null;
  coordinates: Coordinates | null;
  location_precision: string;
  place_type: string;
  tags: string[];
  provider_id: string | null;
  offer_ids: string[];
  related_article_ids: string[];
  related_event_ids: string[];
  source_ids: string[];
  evidence_ids: string[];
  media_ids: string[];
  availability_status: string;
  price_status: string;
  booking_status: string;
  safety_status: string;
  last_verified_at: string | null;
  display_priority: number;
}

export type ArticleType = "NEWS" | "EVENT_ANNOUNCEMENT" | "GUIDE" | "SEASONAL_IDEA";

export interface Article {
  id: string;
  entity_type: "ARTICLE";
  record_status: RecordStatus;
  editorial_status: string;
  verification_status: string;
  is_demo: boolean;
  title: string;
  slug: string;
  summary: string;
  body: string | null;
  article_type: ArticleType;
  category_ids: string[];
  region_id: string;
  related_place_ids: string[];
  related_event_ids: string[];
  published_at: string | null;
  source_id: string | null;
  source_url: string | null;
  source_label: string;
  image_asset_id: string | null;
  valid_until: string | null;
  display_priority: number;
  content_disclaimer: string;
}

export interface DemoEvent {
  id: string;
  title: string;
  description: string;
  venue_place_id: string | null;
  start_at: string | null;
  end_at: string | null;
  timezone: string;
  event_status: string;
  verification_status: string;
  source_id: string | null;
  related_article_ids: string[];
  is_demo: boolean;
}

export interface InterfaceSeed {
  home_featured_place_ids: string[];
  home_featured_article_ids: string[];
  catalog_default_sort: string;
  map_marker_source: string;
  map_empty_state: string;
  demo_badge_text: string;
}

export interface ContentPack {
  schema_version: string;
  dataset_id: string;
  dataset_status: "DEMO_ONLY";
  locale: string;
  generated_for: string;
  disclaimer: string;
  geography: {
    country: string;
    federal_subject: string;
    region_id: string;
    note: string;
  };
  categories: Category[];
  places: Place[];
  articles: Article[];
  events: DemoEvent[];
  providers: unknown[];
  offers: unknown[];
  routes: unknown[];
  sources: unknown[];
  evidence: unknown[];
  media_assets: unknown[];
  interface_seed: InterfaceSeed;
}
