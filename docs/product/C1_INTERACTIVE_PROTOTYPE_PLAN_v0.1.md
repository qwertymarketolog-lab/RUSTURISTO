# RusTuristo — C1 Interactive Prototype Plan

- Version: 0.1
- Date: 2026-12-06
- Status: DRAFT / PROPOSED
- Scope: C1 — Tourist Cabinet only
- Figma file: [RusTuristo — Design System — Product UI](https://www.figma.com/design/XMc0KAM5lAZg4ImesVyCaw/RusTuristo?node-id=0-1)
- Figma file key: `XMc0KAM5lAZg4ImesVyCaw`
- Repository: `qwertymarketolog-lab/RUSTURISTO`
- Branch: `docs/c1-interactive-prototype-plan`

> This document records the intended interactive prototype and its acceptance criteria. It does not certify that all screens, transitions, APIs, or backend behavior already exist. No production, main-branch, backend, infrastructure, or deployment changes are authorized by this plan.

## 1. Objective

Complete and verify the C1 tourist-cabinet prototype as a coherent set of desktop and mobile scenarios. A user must be able to understand and walk through:

1. configuring notification channels and topics;
2. selecting a region and radius for local notifications;
3. searching the catalogue and adding a place, route, or event to a chosen trip day;
4. submitting an account/data deletion request through a careful confirmation flow;
5. accessing a shared date-and-weather widget from the cabinet header.

The prototype must make clear which actions are illustrative and which require future backend integration.

## 2. Scope and boundaries

### In scope

- C1 screens C1-01 through C1-11, with priority on C1-05, C1-10, and C1-11.
- Desktop and mobile layouts.
- Reusable toggle component and common cabinet header widget.
- Prototype navigation, state changes, confirmations, empty/error/success states.
- UX acceptance checks and handoff notes for future engineering.

### Out of scope

- Production implementation or deployment.
- Backend/API changes, database schema, authentication implementation, real push/email delivery, real weather provider integration, geolocation collection, or actual account deletion.
- Starting C2-C9 before C1 is verified and accepted by the owner.
- Treating proposed routes or data contracts as existing implementation.

## 3. C1 screen register

Routes below are proposed product routes and must be reconciled with the source code before implementation.

| ID | Screen | Proposed route | Priority |
|---|---|---|---|
| C1-01 | Tourist dashboard | `/account` | P0 |
| C1-02 | My trips | `/account/trips` | P0 |
| C1-03 | Create trip | `/account/trips/new` | P0 |
| C1-04 | Trip details | `/account/trips/[tripId]` | P0 |
| C1-05 | Route editor and catalogue search | `/account/trips/[tripId]/edit` | P0 |
| C1-06 | Favorites | `/account/favorites` | P0 |
| C1-07 | My reviews | `/account/reviews` | P1 |
| C1-08 | Notifications inbox | `/account/notifications` | P1 |
| C1-09 | Profile | `/account/profile` | P0 |
| C1-10 | Notification preferences | `/account/settings` (settings section) | P1 |
| C1-11 | Security and personal data | `/account/security` | P1 |

Authentication routes are separate: `/login`, `/register`, `/forgot-password`.

## 4. Figma inventory and current known state

Page structure previously established:
- `00 — Foundations & Components`
- `01 — Public Portal`
- `02 — Cabinets, Mobile & Prototypes`

Known reusable components:
- CabinetShell `11:476`
- CabinetHeader `10:178`
- CabinetSidebar `10:177`
- DashboardInfoCard `10:189`
- CabinetEmptyState `10:193`
- Button `2:128`
- Input `2:164`
- StatusBadge `2:143`
- FilterChip `12:14`
- NotificationBanner `12:27`
- DataTable `12:28`
- LoadingState `12:44`
- ErrorState `12:50`
- CabinetMobileNavigation `12:641`

C1 desktop screen nodes:
- C1-01 `18:244`
- C1-02 `18:313`
- C1-03 `18:382`
- C1-04 `18:444`
- C1-05 `18:513`
- C1-06 `18:572`
- C1-07 `18:641`
- C1-08 `18:713`
- C1-09 `18:782`
- C1-10 `18:844`
- C1-11 `18:903`

Known mobile screen nodes:
- C1-05 `19:908`
- C1-10 `19:1098`
- C1-11 `19:1136`
- Other mobile screens were created in the same C1 series; verify exact node IDs before editing.

Registry board: `20:904`.

### Known toggle component

- Component set: `RT / Toggle`, node `39:1079`
- Off variant: `39:1080`
- On variant: `39:1082`
- The component and some screen instances were created. The visual component previously used a white circular thumb; the requested moon/sun glyph revision is still pending.
- Prototype interaction wiring has not been verified.
- Desktop instances were placed in seven rows and mobile instances in four rows. The mobile notification channel row still needs to be split into three independent controls: Push, Email, and in-cabinet messages.

## 5. Shared toggle specification

Use one reusable component across desktop and mobile.

| State | Track | Thumb | Glyph | Meaning |
|---|---|---|---|---|
| OFF | Light grey-blue | White | Moon | Function disabled |
| ON | Primary blue `#1769AA` | White | Sun | Function enabled |

Requirements:
- Moon and sun are vector icons, not emoji or text approximations.
- The thumb remains white; the icon provides the state cue.
- State is communicated by both color and icon, not color alone.
- The control has a visible focus state and a sufficiently large touch target on mobile.
- Labels remain visible and are not replaced by icons.
- OFF is the safe default for optional notification subscriptions unless the user explicitly opts in.
- The prototype must show both variants and allow switching between them where Figma interaction support is available.

### Independent notification controls

At minimum, show separate controls for:
- Push notifications.
- Email notifications.
- In-cabinet messages.

Topic preferences are separate from delivery channels:
- Trip-related updates.
- News and events in the selected region.
- New tourist places and recreation bases in the selected region/nearby radius.
- Polls and requests for feedback about places the tourist has visited.

Do not combine multiple channels into one switch. A topic may be enabled while one or more delivery channels remain disabled; the UI should explain that delivery requires at least one enabled channel.

## 6. C1-10 — Notification settings scenario

### User flow

1. Open Settings → Notifications.
2. Toggle Push, Email, and in-cabinet messages independently.
3. Toggle individual notification topics independently.
4. Choose a region manually.
5. Choose a search radius: 5, 10, 25, or 50 km.
6. Save preferences.
7. Show a clear saved state.
8. Reopen settings and verify that the prototype preserves the selected state.

### Region selection requirements

- Manual region selection must work without granting geolocation permission.
- The UI must distinguish the selected region from the user's current location.
- Radius applies only to geographically scoped topics.
- If location data is unavailable, do not silently guess the user's region.
- Include a clear/reset action and an empty/search-no-results state.

### Acceptance criteria

- [ ] Push, Email, and in-cabinet switches are three independent controls on desktop and mobile.
- [ ] Every toggle uses the moon/sun state design.
- [ ] Topic preferences are independent from delivery channels.
- [ ] Region and radius can be selected manually.
- [ ] Save, saved, loading, and error states are represented.
- [ ] Mobile labels do not overlap or collide with switches.
- [ ] Prototype state remains consistent when navigating away and back, to the extent supported by Figma.

## 7. C1-05 — Catalogue search and add to trip day

### User flow

1. Open a trip and enter the route editor.
2. Search the catalogue.
3. Filter results by places, routes, and events.
4. Inspect a result.
5. Choose the destination trip day (Day 1, Day 2, Day 3, etc., based on the selected trip).
6. Add the result to that day.
7. Show the updated day itinerary and confirmation.
8. Allow the user to remove the item or change its day in the prototype.

### Requirements

- Search results must be clearly marked as demo/sample data if not connected to a real catalogue.
- Do not invent ratings, availability, coordinates, prices, reviews, or live event status.
- Selected day must be explicit before adding.
- Prevent accidental duplicate additions or show a clear duplicate warning.
- Include loading, no-results, error, and successful-add states.
- Desktop and mobile flows must be equivalent in capability.

### Acceptance criteria

- [ ] Search field accepts a query.
- [ ] Place/route/event filters visibly change the result set.
- [ ] A result can be selected and previewed.
- [ ] User can choose a specific trip day.
- [ ] Add action updates the selected day in the prototype.
- [ ] Confirmation identifies both the added item and target day.
- [ ] Empty, loading, and error states are represented.
- [ ] Mobile flow is usable without horizontal overflow.

## 8. C1-11 — Personal data and account deletion request

### User flow

1. Open Security → Personal data.
2. Review the data and account information affected by the request.
3. Choose the account deletion/request action.
4. Explain consequences and possible service disruption.
5. Ask the user to confirm identity through the actual supported authentication mechanism (future implementation).
6. Require an explicit final confirmation, such as typing `УДАЛИТЬ`.
7. Show request submission confirmation and a request status.
8. Provide a way to cancel a pending request where legally and technically permitted.

### Legal and safety requirements

- Treat this as a request workflow, not an instant destructive action.
- The exact legal basis, retention exceptions, processing purposes, identity verification, deadlines, and wording under Russian Federal Law No. 152-FZ require review by qualified legal counsel before release.
- Do not promise immediate erasure of all records. Some records may need to be retained where another legal basis or mandatory retention obligation applies.
- Explain what will happen to active trips, saved content, reviews, and account access.
- Do not collect identity documents in the prototype.
- Never send a real deletion request from a Figma prototype.

### Acceptance criteria

- [ ] The flow explains consequences before confirmation.
- [ ] The user must pass an explicit confirmation step.
- [ ] The prototype distinguishes draft, submitted, pending, completed, rejected, and cancelled states where applicable.
- [ ] No destructive backend action is triggered.
- [ ] Legal copy is marked as requiring counsel review.
- [ ] Desktop and mobile confirmation steps are complete and readable.

## 9. Shared cabinet header — date and weather widget

A shared date/weather widget is requested for the right side of the header across cabinet types. For C1, implement and verify the tourist-cabinet version first; other cabinets are future rollout scope after C1 acceptance.

### Display

- Current date and weekday.
- Weather condition and temperature for a clearly identified selected location.
- Selected city/region.
- Compact responsive presentation on mobile.

### Click interaction

1. Open a popover or compact panel.
2. Select a date using a calendar.
3. Search/select a city or region.
4. Show the location used for weather.
5. Allow return to current date.
6. Distinguish the current date from a selected trip date.

### Data integrity requirements

- Weather must come from a real, approved provider when implemented.
- Never show fabricated temperature, condition, or forecast.
- If weather data is unavailable, show “Погода временно недоступна”.
- The selected calendar date does not imply historical or future weather availability.
- Do not request geolocation permission just to display the widget; manual location selection must be available.
- Weather provider, refresh cadence, attribution, caching, and API contract are future engineering decisions.

### Acceptance criteria

- [ ] Widget appears in the tourist cabinet desktop header.
- [ ] Mobile layout is compact and does not crowd navigation.
- [ ] Date picker opens and supports date selection.
- [ ] Location can be selected manually.
- [ ] Current date and trip date are visually distinguished.
- [ ] Unavailable weather is handled without fabricated values.
- [ ] Widget has loading, error, and no-location states.

## 10. Prototype navigation map

The prototype should connect these paths:

- C1-10: Dashboard or sidebar → Settings → Notifications → Channel/topic toggles → Region/radius → Save → Saved state.
- C1-05: Trips → Trip details → Edit route → Catalogue search → Filter → Result detail → Select day → Add → Updated itinerary.
- C1-11: Profile/Settings → Security → Personal data → Deletion explanation → Identity confirmation placeholder → Typed confirmation → Request submitted → Request status.
- Shared widget: Any C1 screen → Header date/weather widget → Date/location selection → Apply → Updated widget.

Provide back/cancel paths at every modal or confirmation step. Avoid dead ends.

## 11. Verification checklist

Run a complete desktop and mobile walkthrough for each scenario.

### Cross-screen checks

- [ ] Consistent CabinetShell, header, sidebar, and mobile navigation.
- [ ] Shared toggle component is visually identical across screens.
- [ ] Moon appears in OFF state and sun in ON state.
- [ ] Keyboard focus and readable labels are present.
- [ ] No clipped text, overlapping controls, or horizontal overflow.
- [ ] Loading, empty, error, success, and confirmation states are understandable.
- [ ] All navigation links lead to the intended frame.
- [ ] Every modal has a clear close/cancel path.
- [ ] No ungrounded live data is presented as real.
- [ ] Demo data is explicitly labelled.

### Scenario test matrix

| Scenario | Desktop | Mobile | Result |
|---|---|---|---|
| Notification channels | Pending | Pending | Not yet verified |
| Topic preferences and region | Pending | Pending | Not yet verified |
| Catalogue search and add to day | Pending | Pending | Not yet verified |
| Account deletion request | Pending | Pending | Not yet verified |
| Date/weather widget | Pending | Pending | Not yet verified |

## 12. Implementation handoff after prototype acceptance

Only after the owner accepts the prototype:

1. Audit the existing Next.js source and map each proposed route to real existing routes/components.
2. Identify which C1 screens/components already exist and reuse them.
3. Define API contracts with backend owners; do not infer endpoints or schemas.
4. Define persistence semantics for notification preferences, trips, trip items, and deletion requests.
5. Select and approve a weather provider and location-selection strategy.
6. Implement one vertical slice at a time, starting with the trip catalogue/day-add flow or notification preferences after dependency review.
7. Add automated tests for state transitions, authorization, validation, and error recovery.
8. Conduct accessibility and responsive QA.
9. Obtain owner acceptance before any production release.

## 13. Recommended order of work

| Order | Work item | Why |
|---|---|---|
| 1 | Verify current Figma inventory and repair mobile layout | Establish reliable baseline |
| 2 | Finalize moon/sun toggle component and independent mobile channel switches | Reusable control and core notification requirement |
| 3 | Finish C1-10 region/radius and save-state flow | Complete notification scenario |
| 4 | Finish C1-05 search → result → day selection → add flow | Core trip-planning behavior |
| 5 | Finish C1-11 deletion request and status flow | High-risk flow needs careful review |
| 6 | Add shared date/weather widget to C1 header | Shared cabinet foundation |
| 7 | Wire prototype transitions and test all paths | Verify end-to-end usability |
| 8 | Run desktop/mobile acceptance review with owner | Close C1 design stage |
| 9 | Begin source-code audit and engineering contracts for C1 | Move from design prototype to implementation |

## 14. Known blockers and honesty notes

- Figma MCP Starter call quota was reached during the previous work session. Further Figma inspection/editing must wait until access is restored or the plan changes.
- The moon/sun toggle icon revision is requested but not yet saved in Figma.
- The mobile Push, Email, and in-cabinet controls still need to be separated into three independent rows.
- The region/radius selection UI, full deletion confirmation/status flow, and trip-day selection UI were planned but the last save attempt failed; do not mark these as completed.
- Prototype transitions have not been verified as wired.
- The date/weather widget is a new requirement and has not yet been created in Figma.
- The exact Figma node inventory must be rechecked before future edits; IDs in this document are references from prior tool output, not a substitute for live verification.

## 15. Governance

- This document is DRAFT / PROPOSED until explicitly approved by the owner.
- C1 is not accepted until the owner reviews desktop and mobile flows and the checklist is complete.
- C2-C9 remain out of scope until C1 acceptance.
- No changes to `main`, production, backend, DNS, infrastructure, or deployment without separate explicit authorization.
