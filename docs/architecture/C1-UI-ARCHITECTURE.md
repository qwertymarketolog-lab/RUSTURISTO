# Next.js C1 — UI Architecture Requirements

**Status:** Proposed baseline  
**Scope:** Next.js C1 frontend  
**Change class:** Architecture and implementation requirements; no backend, database, deployment, or production changes.

## 1. Purpose

Establish a flexible interface foundation for РУСТУРИСТО. The initial implementation should prioritize clear boundaries, reusable components, responsive behavior, and consistent interface states over pixel-level visual polish. A later visual redesign must not require rewriting business logic or backend contracts.

## 2. Mandatory requirements

### 2.1 Design System

- Use Tailwind CSS as the styling foundation.
- Define design tokens for semantic colors, typography, spacing, radii, shadows, and relevant responsive breakpoints.
- Keep theme and visual values centralized; avoid scattering hard-coded visual values across feature components.
- Provide reusable UI primitives, including at minimum: `Button`, `Card`, `Modal`, and `Badge`.
- Components must expose deliberate variants and states rather than requiring page-specific style duplication.

**Acceptance criteria**
- A global theme/token change can update the shared visual language without editing business logic.
- Shared primitives are used by feature screens instead of duplicating their base styling.
- Component behavior and accessibility states remain consistent across all three interface zones.

### 2.2 Three independent interface zones

The application must have three distinct zones, each with its own layout shell and navigation:

1. **Public website** — discovery, search, destination and travel content, and public conversion flows.
2. **Tourist account** — the tourist's personal area, bookings, profile, communication, and support journeys.
3. **Partner account** — partner workspace, operational tools, offers/services, and relevant account management.

Each zone must have an explicit route/layout boundary. Shared UI primitives may be reused, but navigation, shell composition, and zone-specific access rules must not be coupled.

**Acceptance criteria**
- Each zone renders through its own layout and navigation.
- Shared components do not import or depend on a particular zone's layout.
- Route protection and authorization remain separate from presentation and are enforced by the appropriate application/API boundary.

### 2.3 Separation of responsibilities

Keep the following responsibilities separate:

- **UI/presentation:** renders supplied data and emits user actions.
- **Feature/application logic:** coordinates user flows and business rules.
- **API/data access:** owns HTTP communication, request/response handling, and transport-level errors.
- **Domain types/contracts:** define stable data shapes without depending on visual components.

Avoid embedding fetch calls, business rules, and complex data transformations directly in presentational components. Use typed API functions/hooks or the repository's established data-access conventions. Do not make UI components depend on backend implementation details.

**Acceptance criteria**
- Presentational components can be rendered with supplied props/data without making network requests.
- API access is centralized behind a typed boundary.
- Business rules are testable independently from visual rendering.
- API failures are translated into explicit application states rather than silently swallowed.

### 2.4 Mobile-first responsive behavior

- Design and implement from small screens upward.
- Define responsive behavior for navigation, grids, cards, forms, dialogs, and dense partner/tourist views.
- Ensure controls are usable with touch and keyboard.
- Avoid fixed-width page structures that cause horizontal overflow on common mobile viewports.

**Acceptance criteria**
- Core public, tourist, and partner journeys remain usable on mobile, tablet, and desktop.
- No unintended horizontal page overflow at supported viewport sizes.
- Responsive behavior is verified in automated browser QA and/or documented manual checks.

### 2.5 Explicit interface states

Every data-driven feature must account for the relevant states:

- loading, including skeletons where they improve perceived structure;
- success/content;
- empty results and first-use states;
- recoverable and non-recoverable errors;
- unavailable or failed image/media loading, with suitable placeholders.

State presentation should be consistent and reusable. Do not use skeletons as a substitute for meaningful error or empty states.

**Acceptance criteria**
- Each data-driven screen defines its loading, empty, error, and content behavior as applicable.
- Failed images do not break card or page layout.
- Error states provide a clear next step where one is available.

### 2.6 Redesign readiness

- Visual theme, tokens, and component styling must be changeable without changing domain rules or API contracts.
- Feature screens should compose shared primitives and zone layouts rather than encode a unique design system per page.
- Keep content structure and behavior stable while allowing the visual layer to evolve.

**Acceptance criteria**
- A visual refresh can be delivered primarily through tokens, shared components, and presentation-level composition.
- No backend or business-logic rewrite is required solely to change colors, typography, spacing, card appearance, or page composition.

## 3. Suggested frontend boundaries

The exact directory names must follow the existing C1 repository conventions, but the architecture should preserve these conceptual boundaries:

- app routes and the three zone layouts;
- shared design-system primitives and tokens;
- feature-level screens and components;
- domain/application logic;
- typed API/data-access modules;
- shared state and interface-state components.

Do not introduce a parallel architecture or move unrelated modules solely to match a preferred folder naming scheme.

## 4. Implementation sequence

1. Inspect the current C1 app structure, dependencies, routing, styling, and existing UI components.
2. Confirm Tailwind compatibility with the current Next.js version and configure it using the supported version already selected for C1; avoid an unnecessary major-version upgrade.
3. Establish semantic design tokens and the minimum shared primitives.
4. Establish the public, tourist, and partner layout/navigation boundaries.
5. Establish typed API/data-access and feature-logic boundaries.
6. Add reusable loading, skeleton, empty, error, and media-fallback patterns.
7. Implement mobile-first responsive behavior and verify the three zones.
8. Expand visual polish only after the architecture and core user journeys are stable.

## 5. Scope and safeguards

This document records frontend architecture requirements only. It does not authorize or imply:

- changes to Express backend, Prisma schema, SQL migrations, or database contents;
- changes to authentication provider contracts or production identity flows;
- deployment or switching the current Render frontend service;
- merging this document or any related pull request into the C1 base branch or `main`.

Any implementation must be isolated to the approved Next.js C1 frontend scope and validated through the C1 CI pipeline.

## 6. Definition of done

The UI foundation is considered established when all six mandatory requirement groups above have implementation evidence, the three zones are independently navigable, the core responsive journeys pass QA, and the existing C1 typecheck/lint/build/Playwright validation remains green.
