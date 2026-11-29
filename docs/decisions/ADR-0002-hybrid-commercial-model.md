# ADR-0002: Hybrid Commercial Model and Partner-as-Seller Pilot

- **Status:** ACCEPTED AS PRODUCT/OPERATING BASELINE; LEGAL REVIEW REQUIRED
- **Date:** 2026-11-29
- **Jurisdiction:** Russian Federation
- **Pilot region:** Sverdlovsk Oblast
- **Decision owner:** Product owner
- **Related:** ADR-0001, Issue #2, PR #1

## Context
The product owner selected partner as the commercial subject for the pilot, Russia as the country, Sverdlovsk Oblast as the launch region and a hybrid platform role. The prior foundation described lead generation but did not define “hybrid” or distinguish the platform's own legal entity from the partner's role as supplier.

## Decision
1. For each MVP offer, the named partner/provider is the disclosed seller and contractual supplier of the advertised service, subject to offer-level legal classification.
2. Customer contracts with and pays that provider directly. Provider handles its service delivery and applicable receipt/refund duties.
3. RusTuristo operates discovery, moderation, inquiry routing and partner-platform services. It may charge partners for separately contracted advertising, SaaS, platform or lead-generation services.
4. RusTuristo will not accept, hold, pool, split or refund customer funds in the MVP.
5. “Hybrid” is implemented as separately gated modes: A) directory/discovery/lead routing; B) partner-paid platform services; C) disclosed agency/travel-agent activity, disabled pending legal/registry/contract/tax/KKT approval; D) platform as seller/organiser/tour operator, outside MVP and requiring separate decision and statutory readiness.
6. Each offer and transaction must disclose the actual provider, contracting party, payment recipient, included services, price, cancellation terms and responsible support contact.
7. The legal entity/IP operating RusTuristo remains undecided. This is distinct from the partner being seller. The operating entity and personal-data operator must be identified before commercial launch and before processing is configured.

## Consequences
- MVP can validate demand without holding customer money or owning travel assets.
- Partner revenue is recognised only under a written agreement and applicable accounting/tax rules.
- UI labels and disclaimers do not determine legal classification; actual conduct, contracts, offer composition, customer journey and money flow do.
- No child-group checkout, medical claims, transport organisation or international sales are enabled by this ADR.
- No agency commission or platform checkout may be enabled merely because the architecture is called hybrid.

## Required gates
- Russian tourism counsel: classify actual pilot offers and confirm 132-FZ implications, including agent/operator status and applicable registry duties.
- Accountant/tax adviser: confirm entity, tax regime, partner fee, invoicing and revenue recognition.
- KKT specialist/accountant: review seller/recipient/agent roles and receipt duties before payment handling.
- Personal-data counsel: identify operator, lawful basis, notices/consents, Roskomnadzor notification and localisation.
- Insurance broker/counsel: verify activity-specific provider and organiser cover; do not claim blanket participant insurance.

## Rejected alternatives
- Treating “hybrid” as permission for RusTuristo to act simultaneously as platform, agent and seller without transaction-level classification.
- Collecting customer money in MVP before seller-of-record, KKT, tax, refund and bank/acquirer responsibilities are approved.
- Treating provider obligations as eliminating RusTuristo's own platform, advertising, consumer and data-protection duties.

## Legal note
This ADR is a product and operating decision record, not a legal opinion. It does not itself authorise regulated activity.
