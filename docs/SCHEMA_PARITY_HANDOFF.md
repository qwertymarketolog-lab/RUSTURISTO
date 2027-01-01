# Prisma / PostgreSQL schema parity notes

**Target:** handoff schema approved by the project owner  
**Migration authority:** Prisma Migrate  
**Baseline:** `prisma/migrations/20270102000000_init/migration.sql`

## Mapping

The migration baseline is copied from the approved handoff SQL schema, and `prisma/schema.prisma` is the matching handoff model. The API read queries now use only these tables and fields. The retired Express migration chain and importer are not part of this branch.

## SQL invariants retained in the baseline

The following PostgreSQL-specific invariants are intentionally expressed in SQL migration DDL and are not fully represented by the current Prisma model syntax:

- Coordinate pair/range CHECK constraints on places and route points.
- CHECK constraints on status and verification-status values.
- Positive size/duration/order/message length and feedback subject/type constraints.
- Case-insensitive unique email index `users_email_lower_uq`.
- Partial unique cover-image index `place_media_one_cover_uq`.
- `pgcrypto` extension for `gen_random_uuid()`.

Do not regenerate or replace the baseline solely from Prisma schema without preserving these invariants. Future schema changes must update both Prisma schema and SQL migration and include PostgreSQL catalog assertions.

## Verification required

CI applies the migration to a fresh PostgreSQL 17 database, reapplies it to prove migration idempotency, runs the seed twice, and asserts table/seed/index invariants. This proves the SQL baseline executes and remains stable; it does not by itself prove complete Prisma introspection parity. A separate reviewed Prisma-vs-database diff is still required before production.
