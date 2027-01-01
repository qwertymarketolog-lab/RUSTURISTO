import type { ApiError, ApiResult } from "./types";

export type ResourceState<T> =
  | { status: "idle" }
  | { status: "loading"; previousData?: T }
  | { status: "success"; data: T }
  | { status: "empty"; data: T }
  | { status: "error"; error: ApiError; previousData?: T };

export const idleResource = <T = never>(): ResourceState<T> => ({ status: "idle" });

export const loadingResource = <T>(previousData?: T): ResourceState<T> =>
  previousData === undefined
    ? { status: "loading" }
    : { status: "loading", previousData };

/** Converts transport results into explicit UI states without hiding failures. */
export function toResourceState<T>(
  result: ApiResult<T>,
  isEmpty: (data: T) => boolean,
  previousData?: T,
): ResourceState<T> {
  if (!result.ok) {
    return previousData === undefined
      ? { status: "error", error: result.error }
      : { status: "error", error: result.error, previousData };
  }

  return isEmpty(result.data)
    ? { status: "empty", data: result.data }
    : { status: "success", data: result.data };
}
