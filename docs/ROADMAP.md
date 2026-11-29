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


## People, responsibilities and operating model

The platform is built with a lean core and a network of independent providers and specialists. Do not create a large permanent team before the pilot proves workload and unit economics. See:
- `docs/OPERATING_MODEL_AND_ROLE_PLAYBOOK.md` — role catalogue, responsibilities, authority limits, RACI, work lifecycle, compensation and escalation.
- `docs/decisions/ADR-0004-operating-model-and-role-governance.md` — proposed governance decision and activation gates.
- `docs/templates/ROLE_CARD_TEMPLATE.md` — reusable role description and acceptance/KPI record.
- `docs/templates/WORK_INSTRUCTION_TEMPLATE.md` — reusable step-by-step process instruction.
- `docs/templates/REFERRAL_PARTNER_CARD_TEMPLATE.md` — referral partner operating rules and attribution record.

### Initial team configuration
- Founder / Product Owner: product direction, priorities, budget limits, final acceptance and release decisions.
- Operations & Partner Manager: partner pipeline, onboarding coordination, service consistency, handoffs, overdue work and escalations.
- Product / Technology Lead: architecture, software delivery, security baseline, tests and release evidence; initially fractional/contracted where appropriate.
- External legal, tax and accounting specialists: bounded professional reviews before contracts, paid work, data processing and regulated activity.
- Service-provider partners: supply the actual travel, excursion, accommodation or other service and remain responsible for it under the approved offer model.

Regional coordination, referral publishing, content/SEO, safety review, customer support, advertising and finance/reconciliation are added only when a measurable workload justifies them. One person may cover multiple roles, but each task has one accountable owner and documented acceptance criteria.

### Role and payment activation gates
A role is not commercially active merely because a role card exists. Before engagement or payment, identify the contracting party, classify the actual relationship (employment, independent service, provider, referral publisher, agent or other), approve scope and authority, contract, tax/document process, compensation trigger, access and data permissions.

No salary, commission, referral rate or revenue share is approved in this roadmap. Rates are set only after legal/tax review and pilot unit economics. A person performing ongoing managed work under company schedules and control must not be labelled a self-employed contractor merely to reduce cost.

### Referral programme — future gated capability
Referral links and codes may be prototyped with synthetic data. A paid programme remains disabled until the operating entity is registered and the exact model is reviewed. The referral publisher may share approved links and factual content, but may not negotiate provider terms, promise availability, accept bookings, sign contracts, collect money or act as a representative without separate authority.

Attribution must define unique referral ID, link/code, attribution window, duplicate and fraud rules, qualified-event definition, evidence source, dispute process and permitted data visibility. Candidate remuneration (fixed qualified introduction fee, fixed content/distribution service fee or success fee) is not interchangeable: a transaction-linked fee may create intermediary/agency classification risk. Do not assume a self-employed person under NPD may act under an agency, commission or mandate agreement; Federal Law 422-FZ generally excludes such activity subject to a narrow statutory exception. Obtain written Russian legal and accounting approval before launch.

### Operational readiness sequence
1. Approve the operating model and role cards.
2. Assign named owners for product, operations, technology and external legal/tax review.
3. Create the first provider pipeline and intake records; use business contact details only through a reviewed, proportionate process.
4. Pilot the task lifecycle: intake → classification → assignment → execution → review → acceptance/HOLD → handoff → closure.
5. Define the first provider and offer quality checklists; keep high-risk child, transport and medical activity gated.
6. Validate referral attribution using synthetic events; do not promise or pay rewards before the commercial gates pass.
7. Measure workload and unit economics before adding headcount or fixed recurring costs.
8. Activate each role and any compensation only after the relevant entity, contract, tax, privacy and authority gates pass.

### Operating metrics
Track provider prospects and approval rate; offer evidence completeness and freshness; provider response time; qualified inquiry volume and duplicate/fraud rate once lawful lead capture is enabled; customer complaint and resolution times; acquisition and verification cost; contribution margin per accepted lead/partner; and workload per role. Never reward raw referral or lead volume without quality and fraud guardrails.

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


## First 90-day pilot execution plan

The approved scope, budget ceiling and start condition are recorded in ADR-0005. The detailed execution baseline is `docs/PILOT_90_DAY_PLAN.md`.

- **Approved direction:** broad regional discovery catalogue across Sverdlovsk Oblast, including attractions/culture, excursions/guides, industrial visits, accommodation/recreation, nature/outdoor, non-medical wellness, local events and relevant hospitality.
- **Purpose:** test category coverage, discoverability, provider willingness, information quality and category-level economics. This is not an exhaustive regional directory or a booking marketplace.
- **Days 1–7:** mobilise role owners, freeze category taxonomy, create task board, catalogue register, discovery scripts, cost ledger and risk register.
- **Days 8–30:** map 30 candidates across at least 5 categories, document 15 provider/venue conversations, target 8 non-binding interested contacts across 3 categories, create 10 structured listing records and conduct 20 user interviews.
- **Days 31–60:** expand to 60 candidates, test 5 records across categories, deliver responsive catalogue/map prototype and obtain bounded legal, privacy, content-rights and category-risk reviews.
- **Days 61–90:** compare category economics, target 30+ reviewable records, 3 providers/venues willing to discuss formal terms across 2+ categories, 5 concrete user-interest signals, 5 usability walkthroughs and a GO / REVISE / STOP decision.
- **Initial core:** Founder/Product Owner, Operations & Partner Manager, fractional Product/Technology Lead, provider/catalogue research support and external legal/tax/accounting specialists as needed. Additional roles are activated only against measured workload.
- **Budget:** absolute preparation ceiling 60,000 RUB. First tranche ≤15,000 RUB; second tranche ≤20,000 RUB after G1; third tranche ≤15,000 RUB after G2; contingency ≤10,000 RUB only by separate written approval. These are pre-incorporation preparation limits, not company expenses or reimbursement promises.
- **Start condition:** the 90-day clock does not begin until named role owners accept their role cards, the work board/catalogue register/cost ledger exist, scope and interview materials are approved, and Founder records the start date.
- **Commercial boundary:** no referral rewards, commissions, salaries, paid placements, paid ads, live inquiry forms, bookings, customer funds or production traveller data during this validation cycle. Child-group operations, transport arranging/resale, medical services and package tours remain out of scope.
- **Release gates:** G1 Day 30 supply/demand and category coverage; G2 Day 60 repeatable catalogue quality workflow and plausible legal path; G3 Day 90 evidence-backed GO / REVISE / STOP. GO authorises preparation of a separate incorporation/launch package, not commercial launch.
