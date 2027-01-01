# Gate G0 — read-only inventory baseline (2027-01-02)

## Scope and safety

Read-only inspection of GitHub refs, Render workspace resources, Neon projects/branches and PostgreSQL catalog/data. No files were changed in application branches; no SQL DDL/DML, migrations, seed, ETL, backup/restore, deploy, secret access, or infrastructure changes were performed.

## GitHub baseline

Repository: `qwertymarketolog-lab/RUSTURISTO`.

| Line | Ref | Observed commit SHA | Notes |
|---|---|---|---|
| Main | `main` | `7311d3fd3254e13827dbbaede978bf561242e83f` | Default branch |
| Backend | `implementation/handoff-prisma-backend` | `0424fd7f662313bdc68fa8fd7eb18c38b52ce253` | Express 5 / Prisma |
| Next.js C1 | `work/c1-improved-2026-12-12` | `ca35466e267f8b0107c1258f287f347d15cf6206` | Next.js 14 prototype; no package-lock.json at this SHA |
| Render frontend | `frontend/react-demo` | `65fad82829cd08580e6d87b86c7930cbabec2162` | Vite + React, package-lock.json exists; this is not the selected Next.js C1 |
| Handoff | `handoff/site-development-spec-v1` | `9a9e3dbc51e39980eb53aae9f08f8aca68c36b0e` | Historical approved handoff baseline |
| Docs / Gate G0 | `docs/travel-marketplace-platform-foundation` | `042f60150f44ade33dffa9ad09d537bdbcf69385` | Current documentation PR head at inventory time |

The repository returned 34 branch refs in the inspected listing. No branches were modified or deleted.

### C1 findings

The selected C1 ref contains a root `package.json` with Next.js 14.2.15, React 18 and scripts for `next build`, `next start`, and TypeScript checking. It contains no `package-lock.json` at the inspected SHA. The package manifest includes version ranges for several dependencies; a committed lockfile is required before a reproducible `npm ci` build can be claimed. GitHub Actions run #27 for this exact SHA completed successfully on 2026-12-11, but the workflow installs with `npm install` (not `npm ci`) and therefore does not close the lockfile/reproducibility requirement. The workflow does run typecheck, lint, build and responsive QA.

The separate Render frontend currently points at `frontend/react-demo`, whose manifest is Vite 6 / React 19 and whose `frontend/package-lock.json` exists. Render's configured build is static (`npm ci && npm run build -- --base=/`, publish `dist`). This deployed preview is not the selected Next.js C1 and cannot be treated as proof that C1 is deployed or build-verified.

## Render inventory

Workspace: `My Workspace` (`tea-dcs0euqjnfac73a9fv50`).

- Web service: `rusturisto-api-staging-cuqz` (`srv-dcs1dmqjnfac73abl2gg`), branch `implementation/handoff-prisma-backend`, Node runtime, build `npm ci --no-audit --no-fund`, start `npm start`, health path `/api/v1/ready`, currently not suspended, auto-deploy off.
- Static site: `rusturisto-frontend-preview` (`srv-dcs24tflk1mc73bjp98g`), branch `frontend/react-demo`, root directory `frontend`, publish path `dist`, auto-deploy on.
- No Render Postgres instances found.
- No Render Key Value instances found.

This is an inventory of resources visible to the connected Render workspace, not proof that no external or personal databases/dumps exist elsewhere.

## Neon / PostgreSQL inventory

Organization: `ELVis` (`org-bitter-butterfly-22107510`).
Project: `rusturisto-staging` (`cool-firefly-69348602`), PostgreSQL 17, region `aws-eu-central-1`.
Branch: `staging` (`br-dark-cake-bhq8eawe`), primary/default, ready, not protected, logical size 31,703,040 bytes (about 30.2 MiB).
Database: `rusturisto_staging`, owner `rusturisto_app`.

Only one Neon project and one branch were returned in the connected organization. Only one PostgreSQL database was listed on that branch. The inventory does not discover local dumps, other Neon organizations/accounts, Beget databases, or unmanaged providers.

### Exact row counts observed

| Schema.table | Rows |
|---|---:|
| public._prisma_migrations | 1 |
| public.audit_logs | 0 |
| public.categories | 8 |
| public.feedback_submissions | 0 |
| public.media_assets | 0 |
| public.permissions | 6 |
| public.place_media | 0 |
| public.places | 0 |
| public.regions | 0 |
| public.role_permissions | 0 |
| public.roles | 3 |
| public.route_points | 0 |
| public.routes | 0 |
| public.user_roles | 0 |
| public.users | 0 |
| neon_auth.account | 0 |
| neon_auth.invitation | 0 |
| neon_auth.jwks | 0 |
| neon_auth.member | 0 |
| neon_auth.organization | 0 |
| neon_auth.project_config | 1 |
| neon_auth.session | 0 |
| neon_auth.user | 0 |
| neon_auth.verification | 0 |

These are exact COUNT(*) results from read-only SELECT statements. There are no place, route, user, media, or relationship rows in this inspected database. Seeded catalogue/security data exists: 8 categories, 3 roles and 6 permissions; Neon Auth project_config has 1 row. No user or auth-session rows were observed in the inspected Neon Auth tables.

The public schema has 30 indexes, including unique slug/key indexes, a case-insensitive unique user-email index, route ordering uniqueness, and a partial unique index allowing one cover per place. The public schema has CHECK, PK, FK and UNIQUE constraints. No user-defined triggers were returned by information_schema.triggers for public. The only recorded Prisma migration is `20270102000000_init`, completed successfully with one applied step.

### Data-model and provenance observations

- Current `places` table has scalar `category_id` and `region_id`; no M:N PlaceCategory / PlaceRegion tables are present.
- Current media_assets includes `rights_holder`, `license_type`, and `permission_reference`, but no explicit source URL/provider/source-record field was observed in the inspected columns.
- `place_media` links places to media assets and includes a partial unique cover index.
- The observed staging data contains no media rows, so licensing/attribution completeness cannot be assessed from records; only schema capability can be assessed.
- No ETL was run and no legacy source database was available in the inspected Render/Neon resources.

## Owner confirmation: legacy source availability (2027-01-02)

The project owner confirmed in the project conversation that there is no separate legacy database or SQL dump on Beget. This is recorded as an owner-provided statement, not as independently verified infrastructure evidence. The connected Render/Neon inventory also did not reveal a legacy source, but it cannot establish the absence of local files, other provider accounts, personal workstations, or unconnected storage. Therefore, no legacy source dataset is currently identified or available for ETL; source discovery remains open until the owner confirms whether any other export, archive, or backup exists.

## Findings / blockers

1. **C1 lockfile blocker confirmed:** selected Next.js C1 SHA has no package-lock.json. The Vite preview's lockfile is not a substitute.
2. **Frontend deployment mismatch confirmed:** Render preview serves the Vite `frontend/react-demo` branch, not selected Next.js C1.
3. **Staging is not empty:** categories, roles, permissions, migration metadata and Neon Auth project configuration exist. Any future migration/ETL must preserve these rows and auth-owned schemas.
4. **Schema extension remains necessary:** M:N region/category relationships and source/provenance attribution are not fully represented in the current public schema.
5. **No legacy source dataset identified:** owner confirms there is no separate old database or SQL dump on Beget. No other legacy export/archive/backup has yet been identified; connected Render/Neon inspection is not exhaustive.
6. **No ETL evidence:** no isolated source copy, mapping execution, reconciliation, or dry-run was performed.

## Recommended next actions (still read-only until separately approved)

- Confirm whether any legacy export, archive, backup, or local source files exist outside Beget; if none exist, formally close legacy-source discovery as 'no source supplied/identified' rather than inventing a source dataset.
- Compare the deployed staging schema with the exact `prisma/schema.prisma` and `prisma/migrations` at the backend SHA.
- Build the selected Next.js C1 lockfile in an isolated checkout/CI branch and run install, typecheck and build; do not substitute the Vite lockfile.
- Design additive Prisma model/migration changes for M:N category/region relations and media source attribution, with explicit compatibility mapping.
- Only after a verified backup and isolated copy exist, request/perform ETL dry-run on that copy and reconcile exact counts, foreign keys, duplicates, provenance and repeatability.

## Gate status

**Gate G0 remains BLOCKED — technical evidence pending.** This report confirms part of the current Render/Neon/GitHub baseline and identifies the C1 deployment mismatch. It does not complete full source-database inventory, schema parity, C1 lockfile/CI, ETL dry-run, security/API contract, or Stage 1 backlog acceptance.
