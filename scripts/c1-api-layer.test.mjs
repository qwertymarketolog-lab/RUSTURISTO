import test from "node:test";
import assert from "node:assert/strict";
import { createApiClient } from "../lib/api/client.ts";
import { toResourceState } from "../lib/api/resource-state.ts";

test("API client resolves relative endpoints under the configured base path", async () => {
  let requestedUrl = "";
  let requestedInit;
  const client = createApiClient({
    baseUrl: "https://api.example.test/api/v1",
    fetcher: async (input, init) => {
      requestedUrl = String(input);
      requestedInit = init;
      return new Response(JSON.stringify({ id: "place-1" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    },
  });

  const result = await client.request<{ id: string }>("/places", {
    method: "POST",
    body: { name: "Тест" },
  });

  assert.deepEqual(result, { ok: true, data: { id: "place-1" }, status: 200 });
  assert.equal(requestedUrl, "https://api.example.test/api/v1/places");
  assert.equal(new Headers(requestedInit.headers).get("content-type"), "application/json");
  assert.equal(requestedInit.body, JSON.stringify({ name: "Тест" }));
});

test("API client returns a typed HTTP error", async () => {
  const client = createApiClient({
    baseUrl: "https://api.example.test",
    fetcher: async () => new Response(JSON.stringify({ message: "Недоступно" }), {
      status: 503,
      statusText: "Service Unavailable",
      headers: { "content-type": "application/json" },
    }),
  });

  assert.deepEqual(await client.request("/places"), {
    ok: false,
    error: { code: "HTTP", message: "Недоступно", status: 503 },
  });
});

test("API client rejects non-JSON success responses", async () => {
  const client = createApiClient({
    baseUrl: "https://api.example.test",
    fetcher: async () => new Response("ok", { status: 200, headers: { "content-type": "text/plain" } }),
  });

  const result = await client.request("/places");
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.error.code, "INVALID_RESPONSE");
});

test("API client blocks requests outside the configured API origin and path", async () => {
  let called = false;
  const client = createApiClient({
    baseUrl: "https://api.example.test/api/v1",
    fetcher: async () => {
      called = true;
      return new Response(null, { status: 204 });
    },
  });

  const result = await client.request("https://other.example.test/collect");
  assert.equal(result.ok, false);
  assert.equal(called, false);
});

test("API client normalizes network and abort failures", async () => {
  const networkClient = createApiClient({
    baseUrl: "https://api.example.test",
    fetcher: async () => { throw new Error("socket closed"); },
  });
  const abortClient = createApiClient({
    baseUrl: "https://api.example.test",
    fetcher: async () => { throw new DOMException("aborted", "AbortError"); },
  });

  const network = await networkClient.request("/places");
  const aborted = await abortClient.request("/places");
  assert.equal(!network.ok && network.error.code, "NETWORK");
  assert.equal(!aborted.ok && aborted.error.code, "ABORTED");
});

test("resource-state adapter distinguishes success, empty and error while retaining stale data", () => {
  assert.deepEqual(toResourceState({ ok: true, data: [1], status: 200 }, (items) => items.length === 0), {
    status: "success",
    data: [1],
  });
  assert.deepEqual(toResourceState({ ok: true, data: [], status: 200 }, (items) => items.length === 0), {
    status: "empty",
    data: [],
  });
  assert.deepEqual(toResourceState(
    { ok: false, error: { code: "NETWORK", message: "offline" } },
    () => false,
    [1],
  ), {
    status: "error",
    error: { code: "NETWORK", message: "offline" },
    previousData: [1],
  });
});
