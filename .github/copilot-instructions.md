# Copilot instructions for RUSTURISTO

These instructions apply to GitHub Copilot suggestions, code generation, and code review in this repository. They describe project conventions; they do not replace human review, CI, branch protection, or explicit approval.

## 1. Scope and protected systems

- Work only within the explicitly requested task and its approved files.
- The C1 frontend is a Next.js App Router application using TypeScript, React, and Tailwind CSS.
- Do not modify the Express 5 backend, Prisma schema or migrations, SQL, database contents, authentication infrastructure, Render services, Beget hosting, DNS, secrets, or deployment configuration unless the task explicitly authorizes that exact change.
- Never run migrations, deploy, publish, change production/staging settings, or modify live data as part of an ordinary coding task.
- Do not add a dependency, change a lockfile, or upgrade framework/tool versions without explaining why and obtaining approval.
- Never invent backend routes, request/response contracts, permissions, or authentication behavior. Ask for the approved contract when it is missing.

## 2. Frontend architecture and route zones

- Preserve the three independent Next.js Route Group zones:
  - `app/(public)` — public website;
  - `app/(account)` — tourist account;
  - `app/(partner)` — partner account.
- Route Groups must preserve the existing public URL paths. Do not add a URL segment merely because a route lives in a group.
- Keep zone-specific navigation and shells in their nested layouts. Keep the root `app/layout.tsx` limited to document-level concerns, global styles, fonts, and genuinely shared providers.
- Do not reintroduce `usePathname()`-based zone selection or route-specific shell logic in the root layout.
- Keep public, tourist, and partner concerns isolated. Do not assume authentication, authorization, partner capabilities, or backend endpoints that are not implemented and documented.
- Keep UI components, domain/data-source adapters, and transport concerns in their respective layers. Do not put network or business logic directly into presentation components.
- The architecture reference `docs/architecture/C1-UI-ARCHITECTURE.md` may exist only on a separate or not-yet-merged branch. Check that it exists in the current checkout before relying on it; do not assume an unmerged document is available or create a duplicate automatically.

## 3. Design system, themes, and accessibility

- Prefer existing primitives from `components/ui` (including Button, Card, Badge, Modal, Skeleton, and EmptyState) rather than creating parallel components.
- Use the existing semantic design tokens and Tailwind aliases, such as `bg-primary`, `bg-surface`, `text-primary`, `border-border`, and the established status tokens. Follow the actual tokens already defined in the repository.
- Do not hardcode brand colors or introduce one-off palette values in application components. Do not bypass theme tokens with arbitrary color utilities unless a task explicitly requires a justified exception.
- Preserve responsive, mobile-first behavior and the existing public/account/partner visual separation.
- Provide appropriate loading, empty, error, and disabled states for interactive or asynchronous UI.
- Preserve keyboard navigation, visible focus, accessible names, contrast, and modal focus behavior. Do not remove existing accessibility handling to simplify implementation.

## 4. API transport and data-source boundaries

- Use the typed API transport in `lib/api` and data-source adapters in `lib/adapters`; do not add ad hoc `fetch()` calls inside UI components.
- Represent asynchronous resource UI with the shared resource-state model (`idle`, `loading`, `success`, `empty`, `error`) rather than loosely related booleans.
- Keep DEMO data sources explicit. Do not silently replace DEMO data with network calls.
- An HTTP adapter may only use an endpoint and DTO contract that have been explicitly approved and documented for the frontend/backend integration.
- Validate and handle unsuccessful HTTP responses, malformed payloads, network failures, and cancellation. Never expose secrets or sensitive server details in client-side errors.
- Do not store credentials, tokens, payment data, or unnecessary personal data in frontend source, local storage, logs, or fixtures.

## 5. TypeScript and implementation quality

- Keep TypeScript types explicit at API and domain boundaries. Avoid `any`, unsafe casts, and non-null assertions unless there is a documented, narrowly scoped reason.
- Prefer small, cohesive changes that follow nearby repository patterns. Avoid speculative abstractions and unrelated refactoring.
- Preserve existing URLs, component contracts, and behavior unless the task explicitly changes them.
- Do not suppress TypeScript, ESLint, or test failures with broad disables, ignored errors, or weakened assertions. Fix the cause or explain a verified pre-existing/environmental issue.
- Add or update focused tests for changed behavior, including failure paths and boundary conditions where relevant.

## 6. Verification and pull-request workflow

Before proposing a change, inspect the relevant files, existing tests, and current branch diff. After changes, run the applicable checks. For C1 frontend changes, the expected baseline is:

1. `npm run typecheck`
2. `npm run test:api` when API transport/adapters or their tests are affected
3. `npm run lint`
4. `npm run build`
5. `node scripts/c1-visual-qa.mjs` when UI, routes, layouts, or responsive behavior are affected

- These are the exact commands currently defined by `package.json` and the C1 workflow; re-check the manifest/workflow if scripts change.
- Use Node.js 22 for the established C1 CI workflow.
- Report checks that were not run; never claim they passed without fresh results.
- Open pull requests as Draft by default. Include scope, changed files/behavior, tests and results, and any known limitations.
- Do not merge a pull request, mark it ready for review, or deploy unless the repository owner explicitly authorizes that action and the required checks are green.
- Keep changes isolated on a task-specific branch. Do not push directly to protected or shared base branches.

## 7. When requirements are unclear

- Do not guess about security, identity, authorization, payments, personal data, backend contracts, database changes, or production behavior.
- Ask one focused clarification when a missing decision materially changes behavior or risk.
- Otherwise make the smallest reversible frontend-only assumption, state it in the pull request, and keep the implementation easy to replace.
