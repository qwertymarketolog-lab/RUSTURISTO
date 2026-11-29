# Financial and Payment Model

Status: DRAFT — accountant, tax adviser, acquiring bank and counsel review required.  
Jurisdiction: Russian Federation. Pilot: Sverdlovsk Oblast. Commercial architecture: hybrid.

## 1. Approved MVP money flow — partner is seller
- Customer submits an inquiry through RusTuristo.
- Named provider confirms availability and final terms directly with customer.
- Customer contracts with and pays the provider directly.
- Provider issues the legally required fiscal receipt/document for its service.
- RusTuristo invoices the provider for a separately documented platform, advertising, SaaS or lead-generation service, if the agreed contractual trigger is met.
- No customer funds pass through RusTuristo; no deposits, wallets, pooling, split settlements, payment links in the platform's name or refunds on behalf of providers.

This is the approved default for the Sverdlovsk Oblast pilot, subject to legal review of the actual customer journey and offer.

## 2. Hybrid revenue modes — separate contracts and gates
| Mode | Revenue source | Customer money handled by RusTuristo? | Status |
|---|---|---:|---|
| A. Lead generation | Fixed qualified-lead fee or agreed success fee from provider | No | MVP candidate; contract and attribution rules required |
| B. Partner platform services | SaaS subscription, listing or advertising fee | No | After entity, tax, invoicing and ad disclosures are configured |
| C. Disclosed agency / travel-agent | Commission under agency agreement | Potentially, depending on payment design | DISABLED pending legal classification, registry, contract, KKT and tax review |
| D. Platform seller / tour operator | Sale of own service or tourist product | Yes / potentially | OUT OF MVP; separate approval and statutory readiness required |

“Hybrid” does not mean one transaction can obscure who sells, performs, receives payment or bears refund obligations. The role must be explicit for every offer and transaction.

## 3. Partner fee design
Before charging a partner, record:
- legal name, INN/OGRNIP/OGRN and authorised signatory;
- exact service supplied by RusTuristo;
- fee basis: fixed subscription, published placement, accepted qualified lead or success fee;
- objective definition of a qualified lead and duplicate/invalid lead treatment;
- attribution window and evidence source for success fees;
- invoice/act/document workflow and payment due date;
- VAT/tax status and tax treatment confirmed by accountant;
- cancellation, dispute and adjustment rules;
- advertising labelling and placement disclosure where relevant.

Do not recognise platform revenue solely because a customer opened a listing or submitted an unqualified form. Recognise revenue according to the signed contract and applicable accounting/tax rules.

## 4. Future agency and customer-payment modes — hard gate
Before enabling any agent or payment feature, obtain written review covering:
- exact legal classification under Federal Law 132-FZ and other applicable law;
- whether activity requires travel-agent/tour-operator registry entry or other status;
- disclosed principal, authority, scope of agency and customer-facing disclosures;
- seller/recipient of funds and legal role of each payment intermediary;
- KKT user, receipt issuer, required agent and supplier attributes, including supplier identity/INN where applicable;
- tax recognition of principal and agent revenue;
- settlement reconciliation, refunds, partial refunds, cancellations, chargebacks and complaints;
- bank/acquirer approval and payment-provider contract;
- customer support ownership and evidence/audit trail.

A payment provider or agent does not automatically remove supplier or agent statutory KKT duties. Receipt configuration must be tested against the actual contract and payment flow.

## 5. Unit economics
Track per lead and per completed provider-reported booking:
- qualified leads and duplicate/invalid rate;
- provider acceptance rate;
- conversion to paid service (provider-confirmed);
- gross booking value (informational only in MVP);
- platform revenue by fee type;
- acquisition cost;
- variable moderation, verification and support cost;
- refunds/cancellations and chargebacks only where borne by platform;
- contribution margin and collection delay.

Contribution margin = recognised platform revenue − variable acquisition cost − variable moderation/verification/support cost − payment fees borne by platform − refunds/chargebacks borne by platform.

Gross booking value is not RusTuristo revenue.

## 6. Financial controls
- Operate through a legally identified business entity/IP; do not mix business and personal funds.
- No customer funds accepted in MVP.
- Maintain numbered lead IDs and immutable attribution history.
- Reconcile partner lead reports and success-fee statements monthly.
- Issue invoices/acts and maintain accounting records under the selected entity's tax regime.
- Do not promise guaranteed bookings or guaranteed partner revenue.
- No customer-money handling until the separate payment gate is approved.

## 7. Cost and capital policy
“No own capital” means no owned inventory, transport fleet or advance purchase of tour capacity. It does not mean zero operating costs. Budget for legal/accounting review, data protection, hosting, moderation, verification, insurance appropriate to the platform's own activities and customer support. Validate demand before paid integrations.
