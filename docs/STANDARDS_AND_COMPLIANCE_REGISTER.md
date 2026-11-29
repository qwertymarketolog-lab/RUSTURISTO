# Standards and Compliance Register

Status: DRAFT / engineering control register  
Date: 2026-11-29  
Purpose: build quality into RusTuristo from the start without falsely claiming certification or legal compliance.

## 1. Mandatory law vs voluntary engineering benchmarks
Each requirement must be tagged:
- LEGAL — binding law/regulation for the actual entity, activity, data and channel.
- CONTRACTUAL — required by provider, app store, payment partner, cloud vendor or other contract.
- VOLUNTARY — engineering benchmark adopted by the project.
- CONDITIONAL — applies only if a legal/technical classification gate says so.

A standard's existence does not prove it applies to RusTuristo. A voluntary target is not a certification.

## 2. Russian legal domains to map before production
- Personal data: Federal Law 152-FZ, localisation, operator notification, lawful basis, processor arrangements, data-subject rights, security and cross-border transfer review.
- Information and internet services: Federal Law 149-FZ and applicable rules for the actual service and platform role.
- Advertising: Federal Law 38-FZ, Articles 18.1/18.2, current identifier requirements, ORD/ERIR reporting, restricted content/resources and direct marketing.
- Tourism: Federal Law 132-FZ; actual provider/agent/operator classification and registry/financial-security duties.
- Consumer protection: Federal Law 2300-1 and e-commerce/disclosure obligations applicable to the actual contracting model.
- Cash register: Federal Law 54-FZ, only once a payment flow is designed; seller, agent, receipt issuer and payment recipient must be mapped.
- Copyright and content: rights to photographs, maps, descriptions, reviews, logos and user-generated content.
- Children: child data, advertising, safeguarding, parental consent, transport and excursion-specific requirements before any child-focused service.
- Accessibility, information security, app distribution, electronic signatures and records: applicability must be assessed for each feature and business model.

## 3. Engineering benchmarks
Adopt as design targets, subject to version review:
- OWASP ASVS for web application security requirements.
- OWASP API Security Top 10 for API threat coverage.
- OWASP MASVS for native mobile app security before mobile release.
- WCAG 2.2 AA as an accessibility engineering target; separately map relevant Russian GOST and statutory requirements.
- ISO/IEC 27001 concepts for information-security management; no certification claim unless independently certified.
- ISO 22301 concepts for continuity and recovery planning as the service matures.
- OpenAPI for API contract documentation and automated compatibility checks.
- Semantic versioning and migration discipline for public APIs and data schemas.

## 4. Personal-data system security
Before production personal-data processing, identify the operator and system boundaries, data categories, threat model and required protection level. Assess applicable Government Decree No. 1119 and FSTEC Order No. 21 (and current amendments) with a qualified Russian information-security specialist. Do not assign a security class or declare compliance by guesswork.

## 5. Release evidence
Every production release should retain:
- requirement-to-test traceability;
- dependency and vulnerability scan results;
- code review and deployment approval;
- privacy/data-flow and vendor inventory;
- accessibility smoke-test evidence;
- backup/restore and rollback evidence;
- advertising/legal review for campaign features;
- incident owner and operational runbook;
- exact release commit, environment and artifact.

## 6. Claims policy
Never say “fully compliant”, “certified”, “secure by design”, “all providers insured” or “verified” without scope-specific evidence. Record the standard/version, assessed scope, reviewer, date, findings and remediation status. Unknown remains UNKNOWN.
