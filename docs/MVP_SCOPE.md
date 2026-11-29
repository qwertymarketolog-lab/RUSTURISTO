# MVP Scope — RusTuristo INDUSTRY

Status: DRAFT / implementation target

## Product hypothesis
Schools, families, adult groups and travel agencies need a trustworthy way to discover industrial and educational visits, understand restrictions and request a programme from the actual provider or qualified organiser.

## MVP user roles
- Visitor/customer.
- Enterprise/provider representative.
- Travel-company representative.
- RusTuristo moderator/admin.

## MVP features
### Public catalogue
- Search and filters by region, category, audience, age limits, duration, season, group size and accessibility.
- Offer detail page with provider identity, location, programme, price basis, restrictions, safety requirements, evidence date and contact/request action.
- Clear status: DRAFT, PENDING_VERIFICATION, VERIFIED, TEMPORARILY_UNAVAILABLE, EXPIRED, REJECTED.

### Provider intake
- Application form for legal entity/sole proprietor.
- Contact person and authority to represent provider.
- Offer details, operating conditions, group size, ages, dates, prices and cancellation terms.
- Upload/record evidence references: company details, visitor rules, safety induction, insurance evidence, permits/licences if applicable.
- No automatic publication.

### Customer inquiry
- Name/contact and group type.
- Requested date/window, number of participants and age band.
- Optional school/organisation details.
- Consent and privacy notice.
- Inquiry routed only to selected provider/organiser according to disclosed data-sharing basis.
- No card data, passport details or child health data in MVP.

### Admin
- Verify provider identity.
- Review each offer and evidence.
- Track evidence expiry.
- Approve/reject/suspend.
- Audit log of status changes.
- Export inquiries for operational follow-up.

## Explicitly out of scope
- Instant booking or payment.
- Platform-held customer funds.
- Tour packaging or sale by RusTuristo.
- Transport dispatch.
- Children's group booking confirmation.
- Medical recommendations or health outcome claims.
- Open user-generated listings without moderation.
- International transactions.
- Automatic AI approval of providers or safety evidence.

## MVP acceptance criteria
1. A provider cannot publish without admin approval.
2. An offer cannot become VERIFIED with missing provider identity, location, audience restrictions, safety notes or evidence review.
3. Expired/unknown insurance evidence blocks child-group activation and paid booking capability.
4. Inquiry captures minimal data and shows privacy notice and separate marketing consent.
5. Customer sees the actual provider and who will contact them.
6. Every offer and inquiry has stable ID and timestamps.
7. Status transitions are logged with actor and reason.
8. No payment endpoint or card data collection exists in MVP.
9. Admin can suspend an offer immediately.
10. Automated tests cover role permissions, validation, expiry and audit log.

## First pilot
One region, 3–5 providers, adult/family visits first, no transport included, no children’s group bookings until legal and safety gates are approved.
