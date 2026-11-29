# Platform Requirements and Architecture Baseline

Status: DRAFT / build baseline  
Date: 2026-11-29  
Target market: Russian Federation; pilot Sverdlovsk Oblast  
Legal state: pre-incorporation; non-commercial preparation only

## 1. Product surfaces
### Website (first)
- Responsive, mobile-first public site.
- Canonical destination for provider profiles, offer details, current terms, editorial pages and legal notices.
- Search-engine indexable public pages; no indexing of admin, partner, account or personal data.
- PWA-ready manifest/service worker only after caching and data-security review.

### PWA
- Installable web app for repeat visitors.
- Offline access limited to explicitly public or user-authorised cached data.
- No sensitive personal data in service-worker caches or push payloads.

### Native mobile apps (later)
- iOS and Android clients consume the same versioned backend API.
- Build only after validated demand, retention evidence and store-policy review.
- Permission requests must be contextual and minimal; no location, contacts, camera, photos or notifications permission without a clear feature need.
- Store privacy labels, SDK disclosures, account deletion and support links must match actual data flows.

### Communities and messaging
- Official social groups/channels for audience building, partner announcements, editorial content and support.
- Canonical site links for offer facts and terms.
- Named channel owner/moderators, escalation, anti-spam, impersonation and takedown procedures.
- Do not collect passport, health or child data in comments, direct messages or public forms.

### Partner and admin surfaces
- Partner portal for legal identity, offers, evidence, availability updates and lead status.
- Admin console for moderation, verification, complaints, advertising approvals and audit.
- Strong tenant isolation: each partner sees only its own records and assigned leads.

## 2. Initial architecture
- Frontend: TypeScript web client; framework choice confirmed in a separate technical ADR.
- Backend: documented REST/JSON API, versioned and schema-validated.
- Initial deployment: modular monolith with explicit domain modules; split services only when measurable scaling or isolation requires it.
- Data: PostgreSQL; PostGIS when geo-search is implemented.
- Maps: provider adapter; MapLibre/OSM-compatible architecture, with tile/data licence and attribution checks.
- Files: private object storage with malware scanning, content-type/size limits and expiring access URLs.
- Background work: queue abstraction for email, moderation tasks and integrations; no queue until a real async requirement exists.
- Search: PostgreSQL full-text initially; dedicated search engine only after evidence.
- Analytics: privacy-aware event schema and consent controls; avoid third-party trackers by default.
- Integrations: adapter layer with secrets vault, retries, idempotency, timeouts, circuit breakers, webhook signature verification and audit logs.

This is a technology direction, not a mandate to provision infrastructure before requirements and hosting/data-location review.

## 3. Core domain entities
- Provider — legal identity, type, registration evidence, contacts, verification status.
- Offer — service description, category, location, included components, price basis, terms, provider, publication status.
- OfferRoleMap — seller, performer, contracting party, payment recipient, receipt issuer, refund owner and legal-review status.
- EvidenceRecord — source, issuer, evidence type, issue/expiry dates, scope, verification method, reviewer and immutable audit metadata.
- InsuranceEvidence — policyholder, insured parties, insurer, policy period, territory, covered activity, limits, exclusions, evidence source and status.
- Lead — minimal contact fields, offer, source, lawful basis, notice/consent version, routing state, timestamps and attribution evidence.
- AdvertisingPlacement — format, advertiser, creative, destination, classification, contract, ERID, ORD, reporting state, start/end dates and billing basis.
- Channel — website/app/community identity, owner, moderators, vendor and status.
- ModerationCase, Complaint, AuditEvent, ConsentRecord, DataRequest.

## 4. Status model — fail closed
Suggested enums:
- ProviderStatus: DRAFT, SUBMITTED, IN_REVIEW, VERIFIED, REJECTED, SUSPENDED, EXPIRED.
- OfferStatus: DRAFT, IN_REVIEW, APPROVED, PUBLISHED, PAUSED, REJECTED, EXPIRED.
- EvidenceStatus: MISSING, PENDING, VERIFIED, EXPIRED, REJECTED, INCONCLUSIVE.
- LegalReviewStatus: NOT_STARTED, PENDING, APPROVED_FOR_DEFINED_SCOPE, REJECTED, EXPIRED.
- InsuranceStatus: MISSING, PENDING, VERIFIED_FOR_DEFINED_SCOPE, EXPIRED, INCONCLUSIVE.
- AdvertisingStatus: DRAFT, CLASSIFICATION_PENDING, LEGAL_REVIEW, READY, LIVE, PAUSED, EXPIRED, REJECTED.
- IntegrationStatus: DISABLED, CONFIGURING, TESTING, APPROVED, DEGRADED, REVOKED.

Rules:
- UNKNOWN, MISSING, EXPIRED or INCONCLUSIVE never map to VERIFIED/READY.
- VERIFIED_FOR_DEFINED_SCOPE applies only to named activity, geography, dates and insured parties.
- No offer is published if provider identity, seller role, legal review, mandatory permits, material safety evidence or required insurance is unresolved.
- No ad goes live if classification, advertiser identity, required ERID/marking, reporting owner or approvals are missing.
- No lead is routed if data-sharing authority and notice/lawful-basis gates are unresolved.
- Every state transition records actor, timestamp, reason and evidence reference.

## 5. Security and privacy baseline
- Data minimisation and purpose limitation; collect no data “just in case”.
- Separate public provider data from personal contacts and customer lead data.
- Role-based access, least privilege, MFA for privileged accounts, tenant isolation.
- TLS; encryption at rest where supported; secrets never in source control.
- Rate limiting, bot/abuse protection, CSRF/XSS/SQLi protections and secure headers.
- Dependency, secret and vulnerability scanning; code review; staging; backups and restore tests.
- Audit logs for privileged actions, offer changes, evidence decisions and lead exports.
- Retention and deletion schedules; data-subject request workflow.
- No real child, health, passport, payment-card or precise-location data in development fixtures.
- Hosting and primary personal-data databases for Russian users must be assessed against applicable Russian localisation law before collection.

## 6. Quality attributes
- Performance: define Core Web Vitals and API latency budgets before public beta; monitor real-user and synthetic metrics.
- Accessibility: target WCAG 2.2 AA as an engineering benchmark; verify applicable Russian GOST and legal requirements separately.
- Reliability: health checks, error budgets, backups, tested restore and rollback.
- SEO: canonical URLs, structured metadata, sitemap/robots policy and indexation controls.
- Compatibility: current supported mobile browsers; progressive enhancement.
- Localization: Russian first; explicit currency, locale and time zone; no implicit currency conversions.
- Data portability: export provider and offer records in documented formats.
- Maintainability: lint/type checks, unit/integration/e2e tests, API contract tests and migration rollback plan.

## 7. Non-functional acceptance gates
- No unresolved critical/high security vulnerabilities at release.
- Tenant isolation tests pass.
- Accessibility keyboard and screen-reader smoke tests pass.
- Privacy/data-flow inventory and retention schedule approved.
- Backup restore exercise completed.
- Monitoring, incident owner and rollback procedure documented.
- Legal and advertising claims reviewed for the exact release scope.

## 8. Explicit non-goals for initial build
No checkout, customer funds, split settlement, travel-agent transaction, tour-operator product, transport dispatch, child group booking, medical service claims, automated insurance verification or unreviewed ad network SDK.
