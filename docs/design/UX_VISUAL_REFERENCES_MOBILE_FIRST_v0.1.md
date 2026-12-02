---
id: UX-REFERENCE-001
title: RusTuristo UX Visual References and Mobile-First Direction
version: 0.1
date: 2026-12-02
status: PROPOSED — DESIGN REFERENCE — NOT IMPLEMENTED
owner: Founder
---

# RusTuristo — UX visual references and product direction v0.1

## 1. Purpose

This document records three complementary visual directions for the RusTuristo ecosystem. The references are design inputs, not approved production UI, not a pixel-perfect specification, and not authorization to implement every visual element literally.

## 2. Three reference directions

1. **Founder Control Center** — private, desktop-oriented workspace for the founder and authorized project operators. It is not part of the public tourist experience.
2. **Ecosystem architecture visualization** — a visual model of four portals and shared domain capabilities. It belongs in architecture/product documentation and selected founder views; it is not a tourist-facing map.
3. **Tourist portal — Mobile First** — the public product. Design smartphone journeys first, then adapt to tablet and desktop. The tourist should see only the functions relevant to planning and enjoying a trip.

## 3. Tourist experience principles

- Mobile-first responsive web application; consider PWA installation as a later product capability.
- Simple primary navigation with a small number of clear destinations.
- Discovery-led home page: search, curated inspiration, destinations, useful categories.
- Core journeys: discover a place, inspect its details, save it, plan a trip, find a route, and share feedback.
- Progressive disclosure: advanced filters and secondary functions appear only when needed.
- No founder governance, architecture diagrams, project metrics, or internal development status in the public tourist interface.
- Avoid forcing registration before browsing; request authentication only when a feature requires an account.
- Accessible typography, touch targets, loading states, and readable layouts on narrow screens.

## 4. Mandatory moving, clickable news feed

A visible, horizontally moving news/updates feed is a required component of the public portal, positioned directly below the primary top navigation on desktop and adapted compactly for mobile.

### Required behavior
- Automatic horizontal movement when there is more than one published item.
- Each item is clickable and opens its own destination: a news detail page, event, route, catalog object, or relevant project/public update.
- Manual previous/next controls and swipe interaction on touch devices.
- Pause automatic movement on hover, keyboard focus, or active user interaction.
- Respect reduced-motion preferences; provide a static/paused mode.
- Do not make the entire feed inaccessible to keyboard and screen-reader users.
- Avoid duplicate announcements and focus traps when the feed loops.
- Show publication date and a concise category or label.
- If there are no published items, hide the feed or show a deliberately authored empty state; never display fabricated news.

### Content management
- News items require title, short summary, publication date, category, destination type/reference, destination URL or internal route, publication status, and optional image.
- Only approved/published items appear publicly.
- Draft, scheduled, archived, and rejected items remain private.
- Feed content must be manageable from an authorized editorial/admin interface, not hardcoded into the tourist page.
- Analytics may track opens and interactions only under the project's approved privacy and analytics rules.

## 5. Founder Control Center boundary

The Founder Control Center is a separate, access-controlled application area. It may link to source documents, repository state, decisions, tasks, risks, and product status. It must not be exposed as tourist navigation or mixed into the public portal's information architecture.

## 6. Architecture visualization boundary

The ecosystem diagram is a communication and governance view of the product architecture. Its labels and relationships must be reconciled with the approved domain model before implementation. It must not invent portal names, confirmed capabilities, integrations, operating destinations, or delivery metrics.

## 7. Implementation sequence

1. Confirm the tourist portal's mobile information architecture and primary journeys.
2. Define shared responsive design tokens and reusable components.
3. Build the tourist home page and navigation for narrow screens first.
4. Implement the news feed as a reusable, accessible component backed by a content model and editorial workflow.
5. Add destination/catalog details, route discovery, trip planning, favorites, and community capabilities in approved product order.
6. Build the Founder Control Center separately with role-based access.
7. Add the architecture visualization only after reconciliation with the current approved domain model.
8. Verify mobile breakpoints, keyboard accessibility, reduced motion, loading/error/empty states, and feed destination behavior.

## 8. Acceptance criteria for the news feed

- At least one published item is rendered from content data, not a hardcoded decorative string.
- Every item has a valid destination and opens the correct page when activated.
- Autoplay can be paused and does not restart while the user is interacting.
- Previous/next and touch swipe work.
- Reduced-motion preference disables automatic movement.
- Feed remains usable at 320px viewport width without horizontal page overflow.
- Draft and unpublished items are never visible publicly.
- Empty, loading, and error states are designed and tested.

## 9. Governance status

This document records the founder's requested design direction. It does not approve a production build, select a technology stack, authorize commercial activity, or change the approved roadmap/budget. Product names, portal labels, domain relationships, and functionality must be checked against current approved project documents before implementation.

## 10. Reference assets

The repository should contain the three selected visual reference images alongside this document:

- `01-founder-control-center.webp`
- `02-ecosystem-architecture.webp`
- `03-tourist-mobile-first.webp`

