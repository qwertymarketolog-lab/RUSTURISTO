# Render deployment plan — handoff architecture

**Status:** preparation only; no cloud resources created  
**Decision:** see [ADR-003](../architecture/ADR-003-render-handoff-database.md)

## Current finding

The repository contains a Render Blueprint in the Express deployment branch `product/public-deployment`. It targets a Node/Express runtime, runs `npm ci`, and runs that branch's SQL migrations at service startup. That configuration is **not reusable as-is** for the approved handoff Prisma + SQL architecture.

The current handoff documentation branch contains Prisma schema and a SQL baseline, but is not by itself a complete deployable runtime. The existing Render wizard being empty also does not establish whether historical databases exist elsewhere.

## Target topology

1. GitHub repository branch with the approved runtime implementation and locked dependencies.
2. Render Web Service for the API, created from a reviewed Blueprint.
3. Managed PostgreSQL selected and region/budget approved before creation.
4. One controlled migration/release step; no schema migration on every application restart unless explicitly proven safe for the chosen migration tool.
5. Separate frontend publishing after API URL, CORS and runtime config are verified.

## Required Render service settings (not yet executable)

| Setting | Required value / rule |
|---|---|
| Service type | Web Service |
| Runtime | Must match the selected backend branch and lockfile |
| Build | Reproducible clean install, e.g. `npm ci` only when package-lock.json is committed |
| Start | Start the application only; migrations belong to controlled release step |
| Health check | Implemented, unauthenticated liveness endpoint |
| Readiness | Database-aware readiness endpoint |
| Environment | `NODE_ENV=production`, provider-supplied `DATABASE_URL`, explicit CORS allowlist |
| Secrets | Render secret environment fields only; never in repository |
| Region | Choose consistently with PostgreSQL region and legal/data residency requirements |
| Plan | Confirm budget and availability requirements before choosing a paid or free plan |

## Database requirements

- Use a new empty staging database for first migration tests.
- Pin PostgreSQL major version in CI and staging; verify extension availability (including `pgcrypto` if retained).
- Use the approved single migration authority from ADR-003.
- Do not point a first deploy at an existing/unknown database.
- Run baseline/parity checks, seed twice, verify indexes and constraints, then perform backup and restore drill.
- Store direct migration connection credentials securely; use provider-recommended application connection pooling only after compatibility testing.

## Go/no-go checklist

- [ ] Runtime branch and application entry point selected.
- [ ] `package-lock.json` committed; clean `npm ci` passes.
- [ ] Prisma schema validation and client generation pass.
- [ ] Prisma/SQL parity report approved, including CHECK constraints and partial/expression indexes.
- [ ] One migration authority selected; empty-database migration passes twice in disposable environments.
- [ ] Seed twice passes and does not publish unreviewed content.
- [ ] API integration and contract tests pass against PostgreSQL.
- [ ] Health/readiness, graceful shutdown, TLS, CORS and connection limits verified.
- [ ] Existing DB/secret/backup inventory completed.
- [ ] Provider, region, plan, budget, backups, RPO/RTO and restore procedure approved.
- [ ] Staging deploy and rollback rehearsed.
- [ ] Production deploy explicitly approved by owner.

## Explicitly out of scope until gates pass

No Render service, Postgres instance, Neon project, secret, production migration, importer, or public frontend URL is created or configured by this plan. Do not reuse `render.yaml` from `product/public-deployment` without replacing its runtime/migration assumptions.
