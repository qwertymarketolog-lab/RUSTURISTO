# Legal and Risk Framework

Status: DRAFT — requires review by Russian tourism counsel and accountant before commercial launch.  
Jurisdiction assumption: Russian Federation for the first operating entity and initial domestic offers.

## 1. Role classification before each offer
Every product must be classified before publication:
- Directory/listing only.
- Advertising / lead generation.
- Information service.
- Agent acting on behalf of a disclosed principal.
- Excursion service provider.
- Tour agent selling a tour product formed by a tour operator.
- Tour operator forming and selling a tourist product.
- Transport organizer / charterer / carrier.
- Accommodation or wellness service provider.

The label in the UI does not determine the legal role. Actual conduct, contracts, money flow, offer composition and customer communications determine it.

## 2. MVP permitted workflow
1. Provider submits an offer and legal details.
2. Platform verifies provider identity and evidence.
3. Customer submits an inquiry; no payment is collected by the platform.
4. Platform transfers the inquiry to the named provider only under a documented data-sharing basis.
5. Provider communicates the offer, confirms availability, contracts with customer and receives payment directly.
6. Platform records referral attribution and, if contractually agreed, invoices the provider for a platform/marketing service after the agreed event.

This workflow still requires legal review of consumer, advertising, data and agency implications.

## 3. Tour operator / travel agent boundary
Before selling or packaging accommodation + transport + other travel services, obtain a written classification from counsel under Federal Law 132-FZ. If activity qualifies as tour-operator activity, required registry entry and financial security must be in place before activity begins. If acting as a travel agent, verify applicable registry, agency agreement, disclosure and e-voucher duties for the exact transaction. Do not rely on a generic “we are only a platform” clause.

## 4. Consumer and advertising requirements
- Identify the actual service provider and seller prominently.
- Show full price, what is included/excluded, dates, cancellation/refund terms, restrictions and contact details before a customer commits.
- Distinguish sponsored placements from organic results.
- Substantiate every material claim, including accessibility, age suitability, safety, health and treatment claims.
- Provide complaint and cancellation routes.
- Do not use dark patterns or misleading scarcity/availability.

## 5. Personal data
Before collecting personal data:
- Identify the legal data operator and processing purposes.
- Prepare privacy notice, lawful basis/consent flows, data processing and transfer agreements.
- Assess Roskomnadzor notification requirements before processing.
- For Russian citizens' data collected online, design primary collection, recording, systematization, accumulation, storage, clarification and extraction using databases in Russia, subject to legal exceptions.
- Minimize data; do not collect passport, health, child or emergency-contact data in MVP unless strictly necessary and legally reviewed.
- Define retention, deletion, access control, incident response and vendor/subprocessor list.
- Separate consent for marketing from processing needed to answer an inquiry.

## 6. Children and education groups
Children’s group products are a restricted launch category. Before enabling:
- Written agreement with school/parent/customer and named organizer.
- Parent/legal representative consent and lawful handling of child data.
- Named responsible adults, supervision ratios and safeguarding protocol.
- Emergency contacts, medical/emergency process and incident log.
- Age restrictions and site-specific hazard assessment.
- Transport provider due diligence and compliance with current child-bus rules where applicable.
- Insurance coverage confirmed for children, group activities, transport and the specific site.
- Written enterprise visitor rules, PPE, induction, prohibited zones and evacuation procedure.
Until the checklist is approved, the MVP may display a general information page but must not accept bookings or payments for children’s group trips.

## 7. Health and wellness listings
Use neutral factual descriptions. Do not claim diagnosis, treatment, cure, rehabilitation result or medical efficacy unless the provider's legal status, licence, service and advertising claims have been checked. Distinguish a spa/recreation service from licensed medical services. Display provider identity and source/date for claims.

## 8. Cross-border
International destinations require a separate country review: seller/agency rules, consumer protection, sanctions/payment availability, insurance territory, visas, data transfers, taxes and local provider licensing. Do not infer that Russian domestic approval authorizes international sales.

## 9. Mandatory launch blockers
- Unclear seller or contractual party.
- Unclear tour-operator / agent status.
- Missing provider identity or contract.
- Missing safety/insurance evidence for the activity.
- Child-related controls not approved.
- Payment or fiscal receipt role unresolved.
- Personal-data processing not legally configured.
- Material claims cannot be substantiated.

## Sources for legal review
- Federal Law 132-FZ, current version and amendments.
- Federal Law 152-FZ on personal data.
- Federal Law 54-FZ on cash-register equipment.
- Consumer Protection Law 2300-1.
- Advertising Law 38-FZ.
- Current rules for organized transport of children, including Government Decree 680 dated 02.06.2026, effective 01.09.2026.
- Applicable regional, municipal, industrial-site and sector-specific rules.

This document is a product risk baseline, not a legal opinion.


## 10. Confirmed pilot decisions (2026-11-29)
- Jurisdiction: Russian Federation.
- Pilot region: Sverdlovsk Oblast.
- Commercial architecture: hybrid, implemented as separately gated modes described in COMMERCIAL_MODES_AND_GATES.md.
- MVP default: named partner/provider is intended to be the disclosed seller and contractual supplier; customer contracts with and pays that provider directly.
- RusTuristo does not accept, hold, pool, split or refund customer funds in the MVP.
- Partner-paid platform, advertising, SaaS or lead-generation services require separate written terms and accounting/tax review.
- Agency/travel-agent mode is disabled pending transaction-specific legal classification, current registry checks, agency contract, disclosures, tax and KKT review.
- RusTuristo acting as seller, organiser or tour operator is outside MVP and not approved.
- The legal entity/IP operating RusTuristo itself is still undecided. It must not be confused with the partner/provider that sells a listed service. Identify the platform operator and personal-data operator before commercial launch and before configuring production data processing.

The partner-as-seller model is an operating decision, not a legal conclusion for every possible offer. Actual contracts, offer composition, communications, customer journey, payment flow and operational control may change the classification. Review each offer before publication.

## 11. Important statutory interpretation safeguards
- Under Federal Law 132-FZ, tour-operator and travel-agent status must be assessed against the actual activity and current law. Do not infer exemption from registration or financial-security requirements solely from the fact that a product is called an excursion.
- The statutory exception concerning excursion services in the Russian Federation for no more than 24 consecutive hours relates to the specified financial-security requirement; it does not waive other consumer, safety, contract, tax, advertising, personal-data or sector-specific obligations.
- For agent payment flows, the exact supplier/agent roles and cash-register receipt attributes must be reviewed. Do not assume that an acquiring bank, payment provider or another agent automatically assumes the supplier's KKT obligations.
- Personal-data localisation and Roskomnadzor notification must be assessed for the actual platform operator, data categories, purposes, systems and any cross-border transfers. Do not start production collection before the responsible operator and legal basis are identified.
