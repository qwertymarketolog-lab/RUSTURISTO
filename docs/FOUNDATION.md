# RUSTURISTO — Foundation

Status: DRAFT / decision baseline  
Version: 0.2  
Jurisdiction: Russian Federation  
Initial launch region: Sverdlovsk Oblast  
Commercial architecture: hybrid, with separately gated operating modes

## Mission
Build a partner-led travel discovery and coordination platform connecting travellers, schools, enterprises, tourism businesses, accommodation providers, guides and insurers.

## Product pillars
1. INDUSTRY — verified visits to factories, food producers, farms, workshops, science and education sites.
2. MAP — search and discovery of verified travel, recreation and wellness-related places using filters and natural-language queries.
3. PASSPORT — itinerary, booking references, participant information, documents and trip status in one place.

## Approved commercial decisions (2026-11-29)
- Jurisdiction: Russian Federation.
- Pilot region: Sverdlovsk Oblast.
- Commercial architecture: hybrid.
- For each MVP offer, the named partner/provider is the disclosed seller and contractual supplier, subject to offer-level legal classification.
- Customer contracts with and pays the provider directly. RusTuristo does not receive, hold, pool, split or refund customer funds in the pilot.
- RusTuristo may charge partners for separately contracted platform, advertising, SaaS or lead-generation services.
- The legal entity/IP operating RusTuristo itself is NOT YET DECIDED. This blocks commercial launch and final personal-data configuration.

## Meaning of “hybrid”
Hybrid is a staged product/commercial architecture, not permission to combine legal roles indiscriminately:
1. Mode A — discovery and lead routing: catalogue, moderation, inquiry routing; provider contracts with and receives payment from customer.
2. Mode B — partner-paid platform services: subscription, listing, advertising or qualified-lead fee under a separate agreement; no customer funds handled.
3. Mode C — disclosed agency/travel-agent activity: disabled until counsel classifies the exact transaction and applicable registry, contract, disclosure and fiscal requirements are met.
4. Mode D — platform as seller, organiser or tour operator: outside MVP; requires separate approval and statutory, financial, insurance and operational readiness.

A UI label or feature flag cannot change the legal nature of actual conduct. Classification follows offer composition, contracts, customer journey, communications, money flow and operational control.

## Operating principles
- No owned buses, hotels, facilities or inventory in MVP.
- No unverified availability, prices, safety claims or health claims.
- Every offer has a named provider, legal identity, source, verification date and status.
- Provider responsibility for its service does not eliminate RusTuristo's own obligations as platform, advertiser, data operator or contracting party for its own services.
- Children’s products are disabled until safeguarding, consent, supervision, transport and insurance controls are approved.
- Customer payment collection, deposits, split settlement and platform-held funds remain disabled.
- Russia-first legal configuration; other countries require separate jurisdiction packs.

## MVP boundary
Public catalogue + provider application + customer inquiry + admin moderation + lead handoff to provider. No instant checkout, automatic booking confirmation, customer-money collection, children’s group trip checkout or medical outcome promises.

## Decision gates
G0 RusTuristo legal entity/operator identified; data and consumer-facing roles reviewed.
G1 Legal model and classification of each offer approved.
G2 Provider due diligence and contract approved.
G3 Product/offer safety and insurance evidence accepted.
G4 Partner fee, tax, invoicing and accounting model approved.
G5 Any agency/payment model separately approved, including KKT and refunds.
G6 Pilot release approved.

## Open items
- RusTuristo operating entity, registration details and tax regime: OPEN.
- Future travel-agent activity: NOT APPROVED.
- Platform as seller/tour operator: NOT APPROVED.
- First pilot offer category and named providers: OPEN.


## Pre-incorporation decision (2026-11-29)
- No RusTuristo operating legal entity currently exists or has been selected.
- The project is in a pre-incorporation product, research and partner-network preparation phase.
- No public commercial launch, paid placement, invoicing, agency activity, customer payment collection or production processing of personal data is authorised by this decision.
- Until an operating entity and responsible data operator are formally identified, development and testing must use synthetic/test data or properly anonymised data. Partner discovery may collect business contact details only through a documented, proportionate process after legal review; do not collect traveller/child/health/passport data.
- The partner remains the intended seller/provider for MVP offers. This does not make the partner the operator of the RusTuristo website, app, communities or databases.

## Platform channels and delivery strategy
RusTuristo is planned as one coherent service across:
- responsive public website and installable PWA;
- mobile applications for iOS and Android, introduced after product validation and platform-policy review;
- official communities and channels on social networks and messaging platforms;
- partner workspace and internal moderation/admin console;
- future APIs and integrations with maps, analytics, advertising systems, CRM and approved partner systems.

The website is the initial canonical product surface. Social communities are distribution and support channels, not substitutes for the platform's legal notices, authoritative offer pages, consent records or transaction records. Do not launch every channel at once: release by measurable stage gates.

## Product and engineering principles
- One canonical provider/offer data model and one source of truth across web, PWA, apps and social links.
- API-first modular monolith; versioned API contracts; documented integration ownership.
- Mobile-first responsive UX, accessible interaction, clear Russian-language content and explicit locale/currency/time-zone handling.
- Security and privacy by design; least privilege; MFA for privileged users; encryption in transit and at rest where supported; secret management; backups and tested restore.
- Observability: structured logs, metrics, traces, incident records and audit trail without leaking personal data.
- Secure SDLC: code review, dependency and secret scanning, threat modelling, automated tests, staging environment and rollback plan.
- Vendor portability: avoid hard dependency on one map, analytics, ad network, CRM or cloud provider; maintain export and replacement paths.
- No unverified partner, offer, insurance, availability, review or advertising claim may be presented as verified.

## Release sequence
1. Research and partner interviews; no customer personal data.
2. Public informational website + moderated partner directory using verified business facts and test workflows.
3. Inquiry capture only after operator, privacy notices, lawful basis, data location, retention and security controls are approved.
4. PWA and partner workspace after MVP acceptance criteria.
5. Native apps only after retention/usage evidence and App Store / Google Play policy review.
6. Advertising integrations only after ad inventory classification, contracts, ERID/ORD/ERIR responsibilities and applicable mandatory contributions are assigned.
7. Booking, agency and customer payments remain separately gated by ADR-0002.

## Open launch blockers
- Legal entity/IP and platform/data operator: NOT SELECTED.
- Tax regime, registered address, bank account and signing authority: NOT SELECTED.
- Data processing map, hosting/data location and Roskomnadzor notification assessment: OPEN.
- Advertising chain roles, ORD relationship, reporting and 3% contribution applicability: OPEN.
- Domain ownership, production hosting and security configuration: verify before release.
- Partner pilot roster and offer-level legal/safety review: OPEN.
