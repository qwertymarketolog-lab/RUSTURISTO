---
id: UX-REFERENCE-001
title: RusTuristo UX Visual References and Responsive Design Direction
version: 0.2
date: 2026-12-02
status: PROPOSED — DESIGN REFERENCE — NOT IMPLEMENTED
owner: Founder
---

# RusTuristo — UX visual references and responsive design direction v0.2

## 1. Purpose

This document records complementary visual directions for the RusTuristo ecosystem. The references are design inputs, not approved production UI, not a pixel-perfect specification, and not authorization to implement every visual element literally.

The separate seven-workstream design plan is maintained in [ROADMAP_DESIGN_v0.1.md](ROADMAP_DESIGN_v0.1.md). This reference document does not replace that roadmap.

## 2. Three reference directions

1. **Founder Control Center** — private, desktop-oriented workspace for the founder and authorized project operators. It is not part of the public tourist experience and is designed separately.
2. **Ecosystem architecture visualization** — a visual model of four portals and shared domain capabilities. It belongs in architecture/product documentation and selected founder views; it is not a tourist-facing map.
3. **Tourist portal** — the public product. Its interface must provide a complete experience on smartphones, tablets, and desktop computers.

## 3. Core responsive design principle

**Responsive Design — one tourist ecosystem with a complete user experience on smartphones, tablets, and computers. Design begins with mobile scenarios (Mobile First), but no device version is secondary.**

Requirements:
- Design and verify distinct, appropriate layouts for smartphone, tablet, and desktop breakpoints.
- Preserve core functionality and brand consistency across device classes.
- Adapt navigation, content density, controls, and interaction patterns to the device rather than merely scaling one layout.
- Provide readable typography, sufficient contrast, accessible controls, and clear actions.
- Avoid horizontal page overflow at supported viewport widths.
- Design loading, error, empty, and relevant offline states.
- Verify key user journeys on representative real device sizes.

## 4. Tourist experience principles

- Simple primary navigation with a small number of clear destinations.
- Discovery-led home page: search, curated inspiration, destinations, useful categories.
- Core journeys: discover a place, inspect its details, save it, plan a trip, find a route, and share feedback.
- Progressive disclosure: advanced filters and secondary functions appear only when needed.
- No founder governance, architecture diagrams, project metrics, or internal development status in the public tourist interface.
- Avoid forcing registration before browsing; request authentication only when a feature requires an account.
- Accessible typography, touch targets, and readable layouts across all supported screen sizes.

## 5. Mandatory moving, clickable news feed

A visible, horizontally moving news/updates feed is a required component of the public portal, positioned directly below the primary top navigation on desktop and adapted appropriately for tablet and mobile.

### Required behavior
- Automatic horizontal movement when there is more than one published item.
- Each item is clickable and opens its own destination: a news detail page, event, route, catalog object, or relevant public update.
- Manual previous/next controls and swipe interaction on touch devices.
- Pause automatic movement on hover, keyboard focus, or active user interaction.
- Respect reduced-motion preferences; provide a static/paused mode.
- Do not make the feed inaccessible to keyboard and screen-reader users.
- Avoid duplicate announcements and focus traps when the feed loops.
- Show publication date and a concise category or label.
- If there are no published items, hide the feed or show a deliberately authored empty state; never display fabricated news.

### Content management
- News items require title, short summary, publication date, category, destination type/reference, destination URL or internal route, publication status, and optional image.
- Only approved/published items appear publicly.
- Draft, scheduled, archived, and rejected items remain private.
- Feed content must be manageable from an authorized editorial/admin interface, not hardcoded into the tourist page.
- Analytics may track opens and interactions only under the project's approved privacy and analytics rules.

## 6. Founder Control Center boundary

The Founder Control Center is a separate, access-controlled application area. It may link to source documents, repository state, decisions, tasks, risks, and product status. It must not be exposed as tourist navigation or mixed into the public portal's information architecture. It is outside the seven public tourist-portal design workstreams.

## 7. Architecture visualization boundary

The ecosystem diagram is a communication and governance view of the product architecture. Its labels and relationships must be reconciled with the approved domain model before implementation. It must not invent portal names, confirmed capabilities, integrations, operating destinations, or delivery metrics.

## 8. News feed acceptance criteria

- At least one published item is rendered from content data, not a hardcoded decorative string.
- Every item has a valid destination and opens the correct page when activated.
- Autoplay can be paused and does not restart while the user is interacting.
- Previous/next and touch swipe work.
- Reduced-motion preference disables automatic movement.
- Feed remains usable at 320px viewport width without horizontal page overflow.
- Draft and unpublished items are never visible publicly.
- Empty, loading, and error states are designed and tested.

## 9. Governance status

This document records the requested design direction. It does not approve a production build, select a technology stack, authorize commercial activity, or change the approved product roadmap/budget. Product names, portal labels, domain relationships, and functionality must be checked against current approved project documents before implementation.

## 10. Reference assets

The selected visual reference images are intended to be stored in `docs/design/references/`:

- `01-founder-control-center` (source image)
- `02-ecosystem-architecture` (source image)
- `03-tourist-mobile-first` (source image)

The image files themselves must be committed and verified separately; this document does not imply that they have already been uploaded.
