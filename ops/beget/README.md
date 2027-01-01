# Beget VPS deployment — RUSTURISTO API

This is a provider-specific deployment adapter for the provider-neutral Node.js API image. It is a staging/production runbook, not permission to provision infrastructure or switch traffic.

## Target topology

- Beget Cloud VPS runs Docker Compose and the API container.
- PostgreSQL is external to this Compose stack (prefer a managed/private database service where available).
- The API port is bound to VPS loopback only; host Nginx terminates TLS and proxies to 127.0.0.1.
- The API container is non-root, read-only, capability-dropped and has bounded logs.
- Production seed is intentionally disabled. Never run the development reference seed against production.

## Prerequisites

1. A Beget VPS with a supported Linux distribution, Docker Engine and Docker Compose plugin.
2. A PostgreSQL database reachable from the VPS. Restrict its firewall/allowlist to the VPS and enable TLS where supported.
3. A domain with DNS A record pointing to the VPS. Add AAAA only after IPv6 connectivity is verified.
4. A valid TLS certificate for the domain.
5. A separately tested PostgreSQL backup and restore procedure.

Check the actual Beget account for service availability, region, pricing, network policy and payment conditions before ordering resources.

## Configure

From the repository root on the VPS:

```sh
cp .env.beget.example .env.beget
chmod 600 .env.beget
```

Edit .env.beget and replace every placeholder. URL-encode special characters in the PostgreSQL username/password. Do not put secrets in Git, issue comments, shell history or logs. If the database provider supplies a private CA, mount it read-only into the container and set DATABASE_SSL_CA_FILE to its in-container path.

Confirm the Compose model without starting services:

```sh
docker compose -f compose.beget.yaml config --quiet
```

## Build and release

Build the image from the exact reviewed commit:

```sh
git checkout APPROVED_RELEASE_TAG_OR_COMMIT
docker compose -f compose.beget.yaml build --pull
```

Before applying migrations, take a PostgreSQL backup using the provider's supported method or pg_dump. Store it outside the VPS and verify its checksum and restoreability.

Apply migrations as a separate, explicit release step:

```sh
docker compose -f compose.beget.yaml run --rm --no-deps api npm run db:status
docker compose -f compose.beget.yaml run --rm --no-deps api npm run db:migrate
docker compose -f compose.beget.yaml up -d
docker compose -f compose.beget.yaml ps
curl --fail https://YOUR_PUBLIC_DOMAIN/api/v1/ready
```

Do not run npm run db:seed in production. The guarded seed is only for development, test and staging.

## Nginx and TLS

1. Install Nginx on the VPS and initially configure an HTTP-only ACME challenge location.
2. Obtain and verify the certificate with the chosen ACME client.
3. Copy ops/beget/nginx-rusturisto.conf.example to the Nginx sites configuration.
4. Replace the domain placeholders and verify certificate paths.
5. Run nginx -t, reload Nginx, then verify HTTPS and redirect behavior.
6. Keep the VPS firewall closed to public access on port 4000; only Nginx (80/443) and restricted SSH should be reachable.

## Operations and rollback

- Monitor container health, VPS disk/RAM/CPU, Nginx errors, API 5xx/latency and PostgreSQL connection capacity.
- Rotate credentials after any suspected exposure. Keep production secrets outside the repository.
- Back up PostgreSQL independently of VPS snapshots; VPS file snapshots are not a database backup strategy.
- Roll back the application image to the previous reviewed commit if the new release fails. Do not assume database migrations are reversible; use a forward fix or restore the verified pre-migration backup under an approved recovery plan.
- Keep the previous database backup and old image until the observation window and acceptance checks complete.
- Do not perform DNS cutover or migrate real data until an explicit owner go/no-go decision.

## Current limitations

The API branch currently has no media upload/storage adapter, frontend production service, authentication/CMS CRUD, or object-storage integration. This deployment stack only makes the existing API portable; it does not claim those product capabilities are implemented. Add S3-compatible storage only with a separately specified adapter and tests.
