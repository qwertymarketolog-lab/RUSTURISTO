# RusTuristo Product and Delivery Roadmap

Status: DRAFT / planning baseline  
Date: 2026-11-29  
Jurisdiction target: Russian Federation  
Pilot: Sverdlovsk Oblast  
Current stage: pre-incorporation; non-commercial preparation

## Product north star
One partner-led travel platform with a canonical web experience, shared provider/offer records, mobile clients and managed audience channels. The platform helps people discover places and experiences, while clearly identifying the actual service provider and keeping legal, safety, insurance and advertising evidence attached to each offer and campaign.

## Product pillars
1. INDUSTRY — industrial, food, agricultural, science and educational visits.
2. MAP — searchable map and discovery of verified places, recreation and wellness offers.
3. PASSPORT — itinerary and trip information workspace; no regulated travel/booking functionality until separately approved.
4. PARTNER NETWORK — onboarding, verification, offer management, lead attribution and partner communication.
5. DISTRIBUTION — website, PWA, mobile apps and official communities, all linked to canonical content.

## Delivery stages and acceptance

### P0 — Foundation (current)
Deliverables:
- product mission, scope, legal and commercial role model;
- ADR-0001/0002/0003 and open decision log;
- platform architecture and domain model;
- standards/compliance register and advertising policy;
- partner interview script and evidence checklist;
- risk register, security/privacy threat model and data map template.

Acceptance:
- all unresolved assumptions labelled OPEN/UNKNOWN;
- no entity or legal role invented;
- no production personal data, customer money or paid advertising;
- legal and technical gates documented.

### P1 — Public website / discovery prototype
Deliverables:
- responsive Russian-language site;
- home, catalog, map/search landing, provider profile, offer detail, about, contact and legal-information shells;
- editorial/CMS workflow with moderation and source tracking;
- SEO, accessibility and performance baselines;
- no customer inquiry form until data-operator/privacy gate passes.

Acceptance:
- mobile/desktop smoke tests;
- keyboard navigation and accessibility review;
- no broken canonical links or duplicate provider/offer records;
- factual claims have a source and review date;
- no personal data in analytics or public page metadata.

### P2 — Partner network MVP
Deliverables:
- partner application and admin review;
- provider identity and authority evidence;
- offer submission and offer-level legal/safety/insurance review;
- partner workspace with least-privilege access;
- inquiry/lead routing only after operator, lawful basis, notices, contracts and hosting/data-location gates are approved.

Acceptance:
- tenant-isolation tests;
- audit trail for all verification decisions and changes;
- unknown/expired/inconclusive evidence blocks publication;
- lead routing only to the named provider and only within approved purpose.

### P3 — Map, PWA and travel workspace
Deliverables:
- geo-search and map provider adapter with licensing/attribution;
- installable PWA;
- saved places and trip outline using minimal data;
- offline mode only for public or explicitly authorised data.

Acceptance:
- map source/licence documented;
- no sensitive data in browser/service-worker cache;
- clear distinction between itinerary information and a confirmed booking.

### P4 — Mobile applications
Deliverables:
- native iOS and Android clients only after validated usage;
- shared API and design system;
- store listing, privacy disclosures, SDK inventory and account/data deletion controls.

Acceptance:
- app-store policy review;
- mobile security assessment (OWASP MASVS benchmark);
- permission minimisation and accessibility tests;
- app data disclosures match actual telemetry and SDK behaviour.

### P5 — Advertising and growth integrations
Deliverables:
- advertising inventory and campaign workflow;
- advertiser verification and contract records;
- ORD/ERIR integration or documented manual process;
- ERID and marking controls where applicable;
- campaign analytics and reconciliation;
- official communities and approved messaging integrations.

Acceptance:
- each format has a documented legal classification;
- required advertiser identity, marking, ERID and reporting are present;
- restricted-resource screening is current;
- Article 18.2 contribution applicability and accounting owner documented;
- no ad launches when required data or approvals are UNKNOWN.

### P6 — Booking, agency and payments (future, separate approval)
No implementation until a separate ADR and written legal/accounting/acquirer review approves seller/agent roles, 132-FZ, 54-FZ, tax, refunds, chargebacks, settlement and customer support. Tour-operator/seller functionality remains a separate business decision.

## Cross-cutting workstreams
- Legal: entity, contracts, consumer disclosures, 132-FZ/152-FZ/38-FZ/54-FZ applicability.
- Finance: tax regime, invoicing, partner fee design, ad contribution assessment, unit economics.
- Insurance/safety: activity- and territory-specific provider evidence, children and transport gates.
- Security/privacy: data inventory, localisation, access control, threat model, incident response and retention.
- Product quality: accessibility, SEO, performance, reliability, analytics minimisation and support.
- Operations: provider verification, content moderation, complaint handling, takedown and partner suspension.

## Non-negotiable release rules
- No public commercial operation without a registered operating entity and approved contracts.
- No production personal-data collection before the data operator, lawful basis, notices, hosting/localisation and security are approved.
- No customer-money handling or agency functionality under the current MVP decision.
- No paid advertising before format classification, advertiser identity, required ERID/marking/reporting and fiscal treatment are ready.
- No claims of certification, blanket insurance or verification without scope-specific evidence.
- A missing document or external status is UNKNOWN, not proof of failure or success.
