# RusTuristo — Stage 1: Working Foundation

**Status:** IN PROGRESS  
**Branch:** `product/backend-foundation`

## Implemented foundation slice
- Node.js 22 backend service using Express.
- PostgreSQL connection pool with bounded pool size and connection timeout.
- Environment-based configuration; secrets are excluded from Git.
- Versioned API base at `/api/v1`.
- Liveness endpoint: `GET /api/v1/health`.
- Database readiness endpoint: `GET /api/v1/ready`.
- Ordered SQL migration runner with migration history.
- Initial `places` table and indexes; records default to `unverified`.
- Docker Compose development environment for API + PostgreSQL.
- Automated API/configuration tests and GitHub Actions CI.

## Run locally
Requirements: Docker Compose and Node.js 22+.
1. Copy `.env.example` to `.env`.
2. Start PostgreSQL: `docker compose up -d db`.
3. Install dependencies: `npm install`.
4. Apply migrations: `npm run db:migrate`.
5. Start API: `npm run dev`.

API defaults to port 4000: `/api/v1`, `/api/v1/health`, `/api/v1/ready`. Or run `docker compose up --build`.

## Configuration and security
See `.env.example`. `DATABASE_URL` is required. `DATABASE_SSL=true` enables certificate-verified TLS. `CORS_ORIGIN` is a comma-separated allowlist, not a wildcard. Compose credentials are local-development-only; production secrets must come from the hosting environment's secret manager.

## API contract
Health reports process liveness without a database dependency. Readiness runs `SELECT 1` and returns HTTP 503 when PostgreSQL is unavailable. Errors use JSON with stable `error.code` and safe public messages.

## Current scope and limitations
This is the first backend foundation slice, not a production launch. It does not yet include public place CRUD/search endpoints, accounts, authorization, rate limiting, production secrets management, hosting, backups, or observability integration. CI runs API/configuration tests and applies the initial migration against a temporary PostgreSQL service.

## Acceptance tracking
- [x] Server and API entry point.
- [x] PostgreSQL pool and initial schema migration.
- [x] Environment configuration and secret exclusion.
- [x] Liveness/readiness endpoints.
- [x] Automated API/config tests.
- [x] CI workflow definition.
- [ ] CI run passes on GitHub.
- [ ] Fresh local Docker Compose startup verified.
- [ ] Production hosting and managed database selected (deferred).
