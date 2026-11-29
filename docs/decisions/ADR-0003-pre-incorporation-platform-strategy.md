# ADR-0003: Pre-incorporation Build Strategy and Multi-channel Platform

- **Status:** ACCEPTED AS PRODUCT/ENGINEERING BASELINE; LEGAL REVIEW REQUIRED BEFORE COMMERCIAL OR PRODUCTION DATA PROCESSING
- **Date:** 2026-11-29
- **Jurisdiction target:** Russian Federation
- **Pilot region:** Sverdlovsk Oblast
- **Related:** ADR-0001, ADR-0002, Issue #2

## Context
The product owner confirmed that no legal entity currently exists or has been selected. The project should first prepare the platform and partner network, with a professional foundation for a website, mobile applications, official communities and advertising integrations in Russia.

## Decisions
1. RusTuristo remains in a pre-incorporation, non-commercial preparation phase until an operating legal entity/IP is selected and registered.
2. The website is the first canonical product surface. Build a responsive web experience and PWA-ready architecture before native applications.
3. Native iOS/Android apps are planned as later clients of the same versioned API and canonical data model, released only after product validation and store-policy/privacy review.
4. Official social communities and messaging channels are distribution, education and support channels. They must link to canonical offer pages and cannot be treated as the authoritative contract/price/availability record.
5. The first product architecture is an API-first modular monolith with a shared provider/offer model, role-based partner workspace, moderation/admin console and audit trail. Avoid premature microservices.
6. Integrations (maps, analytics, CRM, ORD/ad networks, push/email, partner systems) are adapter-based, documented, replaceable and disabled until their legal, privacy, security and commercial gates pass.
7. Development before entity formation uses synthetic or anonymised data. No production traveller, child, passport or health data; no paid ads, paid listings, invoices, payment collection or commercial launch.
8. The intended MVP remains partner-as-seller with direct provider payment. Agency and platform-seller modes remain disabled under ADR-0002.
9. Advertising is a separately controlled product capability. Each placement format must be classified; required ad marking, advertiser identity, ERID/ORD/ERIR reporting and any Article 18.2 mandatory contribution must be handled before monetisation.
10. No compliance badge, certification, legal status or insurance coverage may be claimed without current evidence.

## Delivery stages
- **P0 — Foundation:** product discovery, partner interviews, architecture, design system, threat model, legal/standards register; synthetic data only.
- **P1 — Public discovery site:** public pages, search, verified factual provider profiles, moderation, accessibility and performance checks; no personal-data inquiry form until operator/privacy gate passes.
- **P2 — Partner network MVP:** provider onboarding, evidence records, offer moderation and lead routing after entity/data operator, contracts, notices, lawful basis and security are approved.
- **P3 — PWA and mobile apps:** installable PWA first; native apps only when usage evidence justifies cost and platform policies are met.
- **P4 — Advertising and analytics:** consent-aware analytics; paid inventory and integrations only after advertising role, ORD/ERIR process, ERID, reporting, prohibited-resource screening, tax and Article 18.2 contribution review.
- **P5 — Booking/agency/payments:** separate ADR and legal/financial approval; never implied by this decision.

## Consequences
- We can prepare a robust product and partner pipeline without pretending an unregistered project is a commercial operator.
- No commercial revenue is recognised before a contracting entity, signed agreements and accounting treatment exist.
- All clients share canonical provider and offer records, reducing channel drift.
- Legal compliance remains a release gate, not a post-launch patch.

## Rejected alternatives
- Launching website, app, social groups and ad sales simultaneously before the operator and responsibilities are known.
- Collecting traveller data in production before data-operator, localisation, notice and security decisions.
- Treating social-media posts or app-store listings as substitutes for canonical terms and disclosures.
- Enabling ad monetisation based only on a generic “partner promotion” label.

## Open decisions
- Legal form, owner/operator, region of registration and tax regime.
- Domain and hosting ownership/production configuration.
- First provider cohort and offer categories.
- Exact advertising formats and the party responsible for ORD/ERIR reporting.
