# Prisma / PostgreSQL schema parity notes

**Target:** owner-approved handoff schema  
**Migration authority:** Prisma Migrate  
**Baseline:** `prisma/migrations/20270102000000_init/migration.sql`

## Independent comparison evidence

CI applies the migration to a fresh PostgreSQL 17 database, then runs:

- `prisma migrate diff --from-url DATABASE_URL --to-schema-datamodel prisma/schema.prisma --script`
- `prisma db pull --print`

On the reviewed run, the generated diff was exactly:

```sql
-- This is an empty migration.
```

This confirms that Prisma's supported model representation has no schema delta against the migrated database. The introspection output also reports an expression index on `users.email` that requires additional setup for migrations. An empty Prisma diff is not proof that every PostgreSQL-specific CHECK or expression/partial index is represented by Prisma.

## PostgreSQL-only invariants

The SQL baseline deliberately retains constraints that Prisma schema syntax does not fully express:

- Coordinate pair and range CHECK constraints on places and route points.
- Status and verification-status CHECK constraints.
- Positive media size, durations, route point order, and feedback message length.
- Feedback subject-type / subject-id consistency.
- Case-insensitive unique email index `users_email_lower_uq`.
- Partial unique cover-image index `place_media_one_cover_uq`.
- `pgcrypto` extension for `gen_random_uuid()`.

CI independently checks all expected CHECK-constraint counts per table and the required named indexes after migration. Do not regenerate the SQL baseline solely from Prisma without preserving these invariants.

## Verification boundary

The CI evidence proves the SQL baseline executes on clean PostgreSQL 17, is idempotently deployed, and matches Prisma's introspectable model with no generated diff. It does not prove production-data compatibility, backup/restore, security review, CMS authorization, or operational readiness.
