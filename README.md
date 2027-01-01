# RUSTURISTO

RusTuristo — туристическая цифровая платформа. Репозиторий содержит мобильный визуальный прототип и backend API.

## Backend

- Node.js 22, Express 5, PostgreSQL 17.
- Целевая модель БД: `prisma/schema.prisma`.
- Единственная активная migration chain: `prisma/migrations/` (Prisma Migrate).
- Установка зависимостей: `npm ci`.
- Локальный запуск API + PostgreSQL: `docker compose up --build`.
- API: `http://localhost:4000/api/v1`.
- Health: `GET /api/v1/health`; readiness: `GET /api/v1/ready`.
- Каталог: `GET /api/v1/places`, `GET /api/v1/places/:slugOrId`.
- Справочники: `GET /api/v1/regions`, `GET /api/v1/categories`.

## Database and seed

- Express legacy migrations/importer are not used by this backend branch.
- Prisma migration baseline is based on the approved handoff SQL schema.
- Reference seed is idempotent and only inserts categories, roles and permissions. It never creates places, users or published tourism content.
- Seed refuses to run unless `APP_ENV` is development/test/staging and the parsed database hostname is explicitly listed in `SEED_ALLOWED_DATABASE_HOSTS`.
- Never run seed or migrations against an unknown or production database.

## Staging

`render.yaml` describes a manual, non-auto-deploying Render staging Web Service. It does not create a database or configure secrets. Configure a dedicated empty staging PostgreSQL database and the Render environment variables only after reviewing the PR.

The manually triggered GitHub Actions workflow `.github/workflows/staging-database-migrate.yml` expects GitHub Environment `staging` secrets:
- `STAGING_DATABASE_URL`
- `STAGING_SEED_ALLOWED_HOSTS`

The staging workflow applies Prisma migrations and the guarded reference seed. It does not deploy the Render service.

## Provider-portable deployment

- The API image is built from the repository Dockerfile and includes the Prisma schema and migration history required at runtime.
- Local development: `docker compose up --build`; the local Compose profile applies migrations and the guarded reference seed to its isolated development database.
- Beget VPS template: `compose.beget.yaml`, `.env.beget.example`, and `ops/beget/README.md`.
- Production PostgreSQL is external to the API container; use a restricted network path and TLS. Production configuration refuses plaintext PostgreSQL connections.
- Production migrations are a separate, reviewed release step. The reference seed is never run in production.
- The API container runs as a non-root user, exposes its port only on VPS loopback in the Beget Compose profile, and provides a database-aware readiness check.
- No Beget resources, DNS records or production data are created or changed by this repository configuration.

## Prototype

The mobile visual prototype is in `prototype/index.html`; it is separate from the backend and is not a production service.

## Scope

This branch aligns the tourism catalogue read API with the handoff Prisma schema. It does not implement CMS authentication/authorization, CRUD, production data import, or production deployment. Those remain separate workstreams.
