# Content management and ChatGPT operations foundation

Status: proposed implementation contract for a dedicated Draft PR. This document does not authorize production deployment, merging, destructive data changes, or publishing real content.

## Goal

Make RUSTURISTO manageable from one authenticated content workspace and, after a separately secured ChatGPT integration is connected, through natural-language requests in ChatGPT. PostgreSQL remains the source of truth. The public frontend reads published records through the API; editorial drafts remain private.

The owner should be able to ask ChatGPT to:
- inspect content and project health;
- create and edit recreation bases, tours, routes, events and regional pages;
- attach and order licensed media;
- validate required fields, source provenance, dates and duplicates;
- preview changes, publish only after explicit confirmation;
- inspect test results and receive the next recommended test/development step.

## Current verified baseline (2027-01-02)

- Staging migration workflow run 53207635106, attempt 2, completed successfully. All job steps, including database identity guard, Prisma migration and double reference seed, succeeded.
- Neon staging database `rusturisto_staging`, PostgreSQL 17.12, role `rusturisto_app`.
- Public schema contains 15 tables: `_prisma_migrations`, `audit_logs`, `categories`, `feedback_submissions`, `media_assets`, `permissions`, `place_media`, `places`, `regions`, `role_permissions`, `roles`, `route_points`, `routes`, `user_roles`, `users`.
- Reference data: 8 categories, 3 roles, 6 permissions. Regions, places and routes are currently empty. There is no events table.
- Existing public API exposes health/readiness, published regions/categories and published places only.
- Existing frontend branch `frontend/react-demo` still uses hardcoded demo arrays in `frontend/src/services/api.ts`; booking and partner actions are demonstrations, not persisted workflows.
- No admin authentication, editorial CRUD API, event model, media upload integration, or ChatGPT MCP integration is implemented.
- Render API URL is configured, but this review could not independently fetch its live HTTP endpoints; runtime API smoke remains open.

## Content model

### Shared publishing rules
- Every editorial record has a lifecycle: `draft`, `published`, `archived`.
- Public API returns only published records whose parent region/category is also published.
- Draft preview is private and permission-checked.
- Publish/unpublish/archive actions require an authenticated user with explicit permission and create an immutable audit entry.
- Content includes provenance: source URL/name, checked date, editor notes, verification status and media rights metadata where applicable.
- Use stable UUIDs and human-readable unique slugs. Do not use array order or frontend constants as identity.
- Deletion is soft/archive by default. Hard deletion is a separately confirmed maintenance operation.

### Recreation bases and accommodation
Use the existing `Place` entity as the common directory record and add a typed accommodation profile rather than putting important fields into unvalidated JSON:
- accommodation type (recreation base, hotel, guest house, campsite, glamping);
- address and map coordinates;
- phone, email and official website;
- seasonality, check-in/check-out and booking/contact method;
- room/house capacity and accommodation options;
- amenities and facilities as normalized attributes;
- price range / from-price with currency and validity note;
- photo gallery, cover photo, captions, alt text and rights metadata;
- region, categories, verification and publication status.

A recreation base is a typed accommodation record, not a separate unrelated directory.

### Events and public agenda
Add a dedicated `Event` entity:
- title, slug, short and full description;
- event type/category;
- region, venue/place and address;
- start/end timestamps with explicit timezone;
- ticket price/currency, booking URL and organizer contacts;
- poster/gallery media and image rights;
- official source URL, last-verified timestamp and verification status;
- status, SEO fields, created/updated/published audit metadata.
Validate end after start, URL schemes, bounded text, and required venue/region fields. Expired events remain archived/history records and are not silently deleted.

### Other managed entities
- Regions and categories.
- Tourism places, attractions, routes and route points.
- Partners and organizer profiles (after partner authorization model is agreed).
- Feedback, reviews and booking leads as separate workflows; do not represent demo bookings as real reservations.
- Site pages and global settings should be added only after a typed page/content-block contract is designed.

## Security and ChatGPT integration

- No unauthenticated write endpoints.
- Admin/editor login must use modern password hashing, short-lived sessions/tokens, secure cookie or OAuth flow, CSRF protection where cookie-based, rate limits and account lockout controls.
- Enforce role/permission checks server-side for every write and publish action; never trust a role supplied by the browser.
- Keep secrets in Render/GitHub secret stores. Never place database URLs, admin tokens or passwords in prompts, source code, frontend bundles, or audit payloads.
- Every mutation records actor, action, entity, entity ID, request ID and safe before/after summaries in `audit_logs`.
- The ChatGPT connection must be a separately authenticated MCP/app integration with narrow tools (list/get/create/update/validate/preview/publish/archive and test/status operations). It must call the same backend service layer as the CMS, not connect ChatGPT directly to PostgreSQL.
- The integration must use scoped OAuth credentials and least privilege. Publish, archive, and destructive actions require a clear confirmation step. ChatGPT can prepare drafts without publishing.
- Do not treat this repository's existing GitHub/Neon/Render administrative connectors as a replacement for an end-user CMS authorization model.

## API contract target

Public read API:
- `GET /api/v1/places`, `GET /api/v1/places/:slugOrId`
- `GET /api/v1/events`, `GET /api/v1/events/:slugOrId`
- `GET /api/v1/regions`, `GET /api/v1/categories`
- `GET /api/v1/routes`, `GET /api/v1/routes/:slugOrId`

Authenticated editorial API (exact route naming to be implemented consistently):
- `GET/POST /api/v1/admin/places`, `GET/PATCH /api/v1/admin/places/:id`
- `GET/POST /api/v1/admin/events`, `GET/PATCH /api/v1/admin/events/:id`
- equivalent controlled endpoints for regions, categories, routes and media;
- explicit `/publish`, `/archive`, and `/preview` actions with permission checks;
- `GET /api/v1/admin/audit-log`.

Use schema validation, pagination, stable error envelopes, optimistic concurrency/version checks, parameterized SQL, and idempotency keys for retryable create operations.

## Frontend requirements

Replace demo content arrays only after the API contract and integration tests are ready. Public home/catalog/detail pages must load real published content with loading, empty and error states. The admin workspace should have:
- dashboard with content counts, drafts needing review, upcoming events and data-quality warnings;
- sections for recreation bases, tours/routes, events, regions, categories, media and partners;
- create/edit forms with draft preview and explicit publish action;
- source/verification fields and media rights fields;
- audit history and clear success/failure feedback.

Do not claim that booking, payments, partner analytics or user accounts are live until their real backend workflows exist.

## Delivery sequence and acceptance gates

1. **Staging and API smoke:** verify Render `/api/v1/health`, `/api/v1/ready`, root API document and public catalog endpoints against the migrated Neon database. Verify draft exclusion and published fixture visibility. No real content is required.
2. **Schema extension:** add typed accommodation details and Event model with Prisma migration, SQL CHECK constraints/indexes, migration parity checks and seed unchanged. Test on isolated CI PostgreSQL first; then use the guarded staging migration workflow.
3. **Editorial security:** implement authentication, RBAC/permissions, audit logging, validation and rate limits. Prove anonymous writes return 401/403 and users cannot exceed their permissions.
4. **Editorial API vertical slice:** create/edit/preview/publish/archive one recreation base end-to-end. Add integration tests for ownership, validation, audit and public visibility.
5. **Events vertical slice:** create/edit/publish events, timezone/date validation, public agenda filters and expiry behavior.
6. **Media:** integrate object storage with signed uploads, MIME/size validation, image metadata, rights fields and cover ordering. Do not store raw image blobs in PostgreSQL.
7. **Admin frontend:** connect forms and lists to the editorial API; remove fake admin actions.
8. **Public frontend:** replace mock tour arrays with API reads; add recreation-base and events sections; verify responsive UI and SEO.
9. **ChatGPT MCP integration:** expose narrow authenticated tools against the same API, test least-privilege access, approval gates, audit trails and failure recovery.
10. **Operational QA:** backups and restore rehearsal, monitoring, security review, accessibility, performance, duplicate detection and staging end-to-end tests.

## Definition of done

- A recreation base can be created as a draft, previewed, edited, published and then appears on the public website from PostgreSQL without a code change.
- An event can be created with dates, venue, poster, source and ticket/booking link, published and displayed in the agenda.
- Anonymous users cannot mutate editorial content.
- Every write/publish/archive action has a traceable audit record.
- The same safe operations can be requested through the authenticated ChatGPT integration.
- Automated CI, staging migration, API smoke, frontend typecheck/build and end-to-end tests pass.
- No production deployment or merge occurs without the owner's explicit approval.
