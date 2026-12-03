# RusTuristo — Stage 1: Working Foundation

**Status:** COMPLETE — CI VERIFIED  
**Branch:** `product/backend-foundation`  
**Verified commit:** `2a2c372e872d660cd3e5391bd44a20fae3c4a7e3`

## Delivered
- Node.js 22 backend service using Express 5.
- PostgreSQL 17 connection pool with bounded pool size and connection timeout.
- Environment-based configuration; secrets and local environment files are excluded from Git and Docker build context.
- Versioned API base at `/api/v1`.
- Liveness endpoint: `GET /api/v1/health`.
- Database readiness endpoint: `GET /api/v1/ready`.
- Ordered SQL migration runner with migration history.
- Initial `places` table and indexes; records default to `unverified`.
- Docker Compose development environment for API + PostgreSQL.
- Automated API/configuration tests and GitHub Actions CI.

## Verification evidence
The GitHub Actions run for the verified commit completed successfully:
- Static syntax checks passed.
- API tests passed.
- Full Docker Compose stack built and started.
- `GET /api/v1/ready` returned success with PostgreSQL available.
- Migration runner was executed again against the already migrated database.
- Schema and migration-history assertion passed (places table exists; exactly one migration is recorded).
- Docker Compose services were stopped by the CI cleanup step.

CI run: https://github.com/qwertymarketolog-lab/RUSTURISTO/actions/runs/47029165620

## Run locally
Requirements: Docker Compose and Node.js 22+.
1. Copy `.env.example` to `.env`.
2. Start the complete stack: `docker compose up --build`.
3. API defaults to port 4000: `/api/v1`, `/api/v1/health`, `/api/v1/ready`.
4. Stop services with `docker compose down`.

Alternatively, run PostgreSQL with `docker compose up -d db`, install dependencies with `npm install`, apply migrations with `npm run db:migrate`, and start the API with `npm run dev`.

## Configuration and security
See `.env.example`. `DATABASE_URL` is required. `DATABASE_SSL=true` enables certificate-verified TLS. `CORS_ORIGIN` is a comma-separated allowlist, not a wildcard. Compose credentials are local-development-only; production secrets must come from the hosting environment's secret manager.

## API contract
Health reports process liveness without a database dependency. Readiness runs `SELECT 1` and returns HTTP 503 when PostgreSQL is unavailable. Errors use JSON with stable `error.code` and safe public messages.

## Scope boundary
This completes the deployable development foundation, not the production launch. Public place CRUD/search endpoints, accounts, authorization, rate limiting, production secrets management, hosting, backups, and observability integration remain future work. Real-world production hosting and a managed database have not been selected.

## Acceptance
- [x] Server and API entry point.
- [x] PostgreSQL pool and initial schema migration.
- [x] Environment configuration and secret exclusion.
- [x] Liveness/readiness endpoints.
- [x] Automated API/config tests.
- [x] GitHub Actions CI passes.
- [x] Full Docker Compose startup verified in CI.
- [x] Re-running migrations is idempotent.
- [ ] Production hosting and managed database selected (deferred to launch stage).
