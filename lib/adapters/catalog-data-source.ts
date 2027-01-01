import type { Place } from "../types";
import type { ApiClient, ApiResult } from "../api/types";
import { getPlaces } from "../content";

/** Stable frontend seam shared by the demo and future HTTP catalog sources. */
export interface CatalogDataSource {
  getPlaces(): Promise<ApiResult<Place[]>>;
}

export function createDemoCatalogDataSource(): CatalogDataSource {
  return {
    async getPlaces() {
      return { ok: true, data: getPlaces(), status: 200 };
    },
  };
}

/**
 * HTTP adapter requires an explicitly supplied, backend-approved endpoint.
 * No route is assumed here because the frontend/backend contract is not yet frozen.
 */
export function createHttpCatalogDataSource(
  client: ApiClient,
  endpoint: string,
): CatalogDataSource {
  return {
    getPlaces: () => client.request<Place[]>(endpoint),
  };
}
