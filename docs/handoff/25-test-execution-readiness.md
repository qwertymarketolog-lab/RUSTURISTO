# 25. План сквозной проверки и готовность к исполнению AT-01…AT-18

**Назначение:** связать acceptance cases из документа 19 с исполняемыми тестами после появления приложения. Документ не утверждает, что AT-сценарии уже пройдены.

## 1. Что уже автоматизировано

GitHub Actions run 53187260933 (completed/success) подтвердил инфраструктурные проверки:

- OpenAPI 3.1 lint без warnings;
- PostgreSQL 16 migration на чистой БД;
- Prisma validate/generate и Prisma-managed schema parity;
- seed дважды с проверкой идемпотентности и контрольных counts;
- отрицательные SQL tests для email uniqueness, cover uniqueness, media size, координат, route distance/order и feedback message;
- наличие critical indexes и CHECK constraints.

Эти проверки подтверждают контракт данных и SQL baseline, но не заменяют API, browser или acceptance tests.

## 2. Матрица AT-01…AT-18

| ID | Область | Целевой автоматизированный тест | Текущий статус |
|---|---|---|---|
| AT-01 | Публичный каталог | API integration + response contract: published-only, pagination, stable sort | Не исполняется: API runtime отсутствует |
| AT-02 | Фильтры | API integration: region/category query params и URL state | Не исполняется |
| AT-03 | Draft/archived | API integration: slug lookup возвращает 404 | Не исполняется |
| AT-04 | Пустая карточка | Playwright: без фото/координат нет пустых блоков и runtime error | Не исполняется |
| AT-05 | Маршрут и точки | API + Playwright: order_index ASC, текстовая версия | Не исполняется |
| AT-06 | Нет аудио/карты | Playwright: graceful fallback, no autoplay | Не исполняется |
| AT-07 | Feedback | API integration: валидный POST без контакта → 201 и очередь | Не исполняется |
| AT-08 | Валидация feedback | API integration: short/long message → 400/422 | SQL short-message constraint проверен; API mapping не проверен |
| AT-09 | Rate limit | API integration: превышение лимита → 429 без утечки | Не исполняется |
| AT-10 | CMS auth | API integration: без session → 401 | Не исполняется |
| AT-11 | RBAC | API integration: без permission → 403 и без mutation | Не исполняется |
| AT-12 | Публикация | API integration: invalid required fields/media rights block publish | Не исполняется |
| AT-13 | Reorder points | API integration: atomic reorder, unique order_index | SQL unique/check constraints есть; API atomicity не проверена |
| AT-14 | Delete media | API integration: linked published media → 409 | Не исполняется |
| AT-15 | Audit | API integration: actor/action/entity/time, no secrets | Не исполняется |
| AT-16 | Responsive | Playwright viewport matrix 320–767 px, overflow assertion | Нет готовых frontend screens |
| AT-17 | Accessibility | Playwright keyboard/focus checks + automated axe scan | Нет готовых frontend screens |
| AT-18 | Provider failure | Integration/E2E with failing map/object-storage adapters | Нет приложения и adapters |

## 3. Минимальные prerequisites для запуска

1. Next.js/TypeScript application package manifest и runtime entry points.
2. Реализованные public/CMS route handlers, session middleware, CSRF checks и RBAC service.
3. Test configuration и deterministic setup/teardown для PostgreSQL.
4. Test adapters для S3-compatible storage и map provider failures.
5. Seed/fixtures wired into test lifecycle.
6. Staging environment for acceptance sign-off; local CI tests alone do not prove staging behavior.

## 4. Предлагаемая структура test layers

- **Static contract:** Redocly lint OpenAPI 3.1 (уже есть).
- **Database integration:** migration, Prisma parity, seed idempotency, SQL constraints (уже есть).
- **API contract/integration:** response/request validation against OpenAPI, status codes, auth/RBAC and error envelope (после реализации API).
- **Browser E2E:** Playwright for catalog, place, route and CMS workflows (после реализации UI).
- **Accessibility/responsive:** viewport checks, keyboard navigation, automated accessibility scan.
- **Resilience:** controlled failure of map/media adapters.

## 5. Definition of completion

AT-01…AT-18 считаются закрытыми только при наличии:
- executable test case and test ID;
- deterministic fixtures;
- fresh CI result with passed assertion;
- evidence from staging for acceptance scenarios that require staging;
- no open blocker/critical defects.

**Current result:** database/OpenAPI baseline checks pass, but all 18 application-level acceptance scenarios remain unverified until the application and staging environment exist.
