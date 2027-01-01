# Render staging runbook

**Purpose:** deploy the Express + Prisma API to an isolated staging environment only.  
**Render Blueprint:** `render.yaml`  
**Application branch:** `implementation/handoff-prisma-backend`  
**Automation:** manual deploy; automatic deploy is disabled.

## Resources to create

1. A new, dedicated PostgreSQL database for staging. It must not contain production or valuable data. Use a provider with PostgreSQL 17 compatibility and TLS. Do not reuse any existing project database until its owner, contents, backups and migration history are verified.
2. A Render Web Service created from this repository's `render.yaml`. The Blueprint creates the API service only; it does not provision PostgreSQL.
3. A GitHub Actions Environment named `staging` with the secrets below.

## GitHub Environment secrets

Set these in GitHub repository Settings → Environments → staging:

- `STAGING_DATABASE_URL`: full PostgreSQL connection string for the dedicated staging database; keep private.
- `STAGING_DATABASE_HOST`: hostname only, exactly matching the connection URL.
- `STAGING_DATABASE_NAME`: database name, exactly matching the URL path.

Do not paste connection strings or passwords into chat, commits, PR comments or logs. The workflow validates the target host/name and refuses a non-empty database that has no Prisma migration history. The seed also checks `APP_ENV=staging` and the explicit host allowlist.

## Render environment variables

After creating the Blueprint service, set:

- `DATABASE_URL`: the same dedicated staging database connection string as `STAGING_DATABASE_URL`.
- `DATABASE_SSL=true`.
- `APP_ENV=staging` (provided by the Blueprint).
- `CORS_ORIGIN`: exact frontend origin(s), comma-separated if needed. Do not use a wildcard.

The platform-provided `PORT` is used automatically.

## Deployment sequence

1. Create the dedicated staging database and note its hostname and database name.
2. Add the three GitHub Environment secrets. Keep the connection URL private.
3. In Render, create a Blueprint from this repository and select branch `implementation/handoff-prisma-backend`. Review the plan before applying it. Confirm the Web Service is named `rusturisto-api-staging` and auto-deploy remains disabled.
4. Set Render's `DATABASE_URL` and `CORS_ORIGIN`; save without exposing values.
5. Before manual dispatch, merge the one-file workflow entrypoint PR #30 into the repository default branch. GitHub only exposes `workflow_dispatch` when the workflow file exists on the default branch. Then manually run **Staging database migration** against Environment `staging`. It checks target identity, deploys Prisma migrations and runs the guarded reference seed twice.
6. Only after the migration workflow succeeds, manually deploy the Render Web Service.
7. Verify `https://YOUR_RENDER_SERVICE.onrender.com/api/v1/ready` returns HTTP 200 with database connected, and `/api/v1/categories` returns the seeded categories.
8. Record the Render service URL, database provider/region, migration run, health check, and backup/restore evidence in the staging register. Do not record secrets.

## Rollback and boundaries

- This is staging only. No production migration, production seed, real catalog import, DNS cutover or traffic switch is authorized.
- Take a database backup before any later staging data migration and prove that it can be restored.
- If deployment fails, stop the service; preserve logs and the staging DB for diagnosis. Do not retry against another database until the target identity is confirmed.
- Render's free web instance may sleep after inactivity; staging is not a production SLA.
- Before moving to Beget, reuse the provider-neutral Docker/runtime configuration and repeat the same clean database, migration, smoke-test and restore checks there.
