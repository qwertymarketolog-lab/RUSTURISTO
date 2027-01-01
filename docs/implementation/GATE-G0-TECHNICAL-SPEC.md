# Техническое задание — Gate G0: архитектурная консолидация РУСТУРИСТО

- **Статус:** Architecture decisions approved by owner; Gate G0 remains BLOCKED pending technical evidence
- **Дата:** 2027-01-02
- **Основание:** независимый технический аудит от 2027-01-02 и PR #34
- **ADR:** [ADR-002 — Целевая архитектура платформы](../adr/ADR-007-architecture-reconciliation.md)
- **Аудит:** [RUSTURISTO — независимый технический аудит](../audits/independent-technical-audit-2027-01-02.md)
- **Связанный PR:** [#34](https://github.com/qwertymarketolog-lab/RUSTURISTO/pull/34)

## 1. Цель

До начала функциональной разработки зафиксировать единую архитектуру и план перехода от каталожного прототипа к маркетплейсу. Gate G0 — документально-аналитический этап. Он не включает реализацию авторизации, создание новых таблиц, ETL запуск на staging/production, перенос инфраструктуры или реальные интеграции.

## 2. Исходное состояние (по аудиту)

Аудит сообщает:
- Express 5 backend с read-only каталогом, тестами и CI;
- Prisma schema и миграция каталога, применённая на staging;
- Next.js C1 demo, Vite React demo и static HTML prototype;
- отдельные несовместимые SQL data migrations и handoff Prisma schema;
- OpenAPI содержит операции, которых нет в реализации;
- auth, organizations, partner onboarding, booking, payment, messaging и supplier integrations не реализованы.

Все эти сведения являются срезом на дату аудита и должны быть повторно проверены перед техническими изменениями.

## 3. Область работ Gate G0

### G0.1 — Зафиксировать архитектурные решения

- [x] Владелец утвердил ADR-007 2027-01-02.
- [x] Владелец утвердил разделение Next.js C1 frontend + Express 5 backend; конфликтующая граница runtime из handoff ADR-001 заменена ADR-007.
- [x] Express 5 утверждён как отдельный backend API runtime.
- [x] Prisma Migrate утверждён как единственная цепочка миграций; SQL-native constraints остаются внутри Prisma migration SQL.
- [x] Next.js C1 утверждён как целевая frontend линия.
- [ ] Зафиксировать правила использования Prisma Client и parameterized raw SQL.
- [ ] Зафиксировать, что нецелевые frontend/SQL линии не удаляются до отдельного плана архивирования.

**Результат:** утверждённый ADR и матрица source-of-truth (backend, frontend, schema, OpenAPI, deployment).

### G0.2 — Инвентаризация и baseline

- [ ] Повторно получить актуальные commit SHA для main, backend, C1, data и handoff веток.
- [ ] Зафиксировать актуальные открытые PR, их base/head и CI статусы.
- [ ] Проверить текущее состояние staging API, Neon schema и Render deployment без изменения ресурсов.
- [ ] Зафиксировать фактические таблицы/индексы/constraints и сопоставить с Prisma schema.
- [ ] Подтвердить отсутствие неожиданных пользовательских данных и определить безопасную среду для тестов.
- [ ] Составить перечень расхождений между OpenAPI и Express routes.

**Результат:** baseline report с SHA, schema diff, route inventory и ссылками на CI.

### G0.3 — Единая модель схемы и ETL-план

- [ ] Утвердить handoff Prisma schema как целевую только после независимой проверки актуального файла и staging parity.
- [ ] Сопоставить каждую таблицу/колонку legacy SQL data-line с целевой Prisma schema.
- [ ] Определить mapping для 17 мест, 24 регионов, категорий, источников и лицензий/атрибуции медиа (цифры — по аудиту, подлежат перепроверке).
- [ ] Определить правила потерь/преобразований: в частности, множественные категории и provenance.
- [ ] Определить стратегию повторного запуска, dry-run, отчётности, rollback и reconciliation ETL.
- [ ] Подготовить тестовые fixtures и ожидаемые counts/checksums.

**Результат:** утверждённая mapping-таблица и ETL design; ETL в рамках G0 не запускается.

### G0.4 — Frontend source-of-truth

- [ ] Зафиксировать C1 конкретным commit SHA.
- [ ] Проверить lockfile; если отсутствует — оформить отдельную задачу на генерацию и commit lockfile.
- [ ] Определить API base URL и typed client generation из единого OpenAPI контракта.
- [ ] Составить список mock данных, KPI и booking CTA, которые должны оставаться явно демо либо быть скрыты до появления backend.
- [ ] Зафиксировать маршруты публичного сайта, туристического и партнёрского кабинетов.

**Результат:** frontend baseline и отдельный список работ для production readiness.

### G0.5 — Безопасность и границы данных

- [ ] Утвердить tenant model: Organization, OrganizationMember, роли, ownership поля.
- [ ] Зафиксировать auth contract: register/login/logout/refresh, подтверждение контакта, recovery, cookie/CSRF стратегия, rate limits.
- [ ] Определить, какие идентификаторы внешних identity providers хранятся, а какие персональные данные не собираются.
- [ ] Зафиксировать threat model для partner isolation, admin endpoints, webhooks, media uploads и audit trail.
- [ ] Проверить staging GitHub Environment protection вручную; записать результат.
- [ ] Подготовить требования к retention, consent, export/delete и юридической проверке ПДн.

**Результат:** security decision record и тестируемые access-control invariants. Не создавать реальные OAuth secrets и не включать login provider в рамках G0.

### G0.6 — План реализации и зависимости

- [ ] Сформировать вертикальный срез Этапа 1: турист registration/login → partner application → organization approval → staff invitation → draft place.
- [ ] Разбить на PR-sized задачи с владельцем, зависимостями, тестами и rollback.
- [ ] Отделить обязательные P0/P1 исправления от функций будущих этапов.
- [ ] Зафиксировать supplier access prerequisites и legal/commercial dependencies.
- [ ] Оценить трудозатраты после discovery, не считать оценки аудита гарантированным календарным планом.

**Результат:** согласованный backlog Этапа 1 и план последовательности PR.

## 4. Архитектурные ограничения

- Не менять main напрямую; документальные изменения вести через PR.
- Не сливать PR #34 автоматически и не менять его base branch без отдельного решения.
- Не выполнять Prisma migration, SQL DDL, ETL или seed на staging/production в рамках G0.
- Не менять Render, Neon, DNS, Beget, secrets, GitHub Environments или branch protection.
- Не создавать реальные OAuth credentials и не включать публичную регистрацию.
- Не выполнять платежи, бронирования и supplier API calls.
- Не удалять/архивировать ветки и не закрывать другие PR.
- Все персональные/партнёрские доступы проектировать deny-by-default.

## 5. Критерии приёмки Gate G0

**Gate G0 нельзя закрыть только созданием документов.** Архитектурные решения владельцем утверждены (ADR-007 Accepted). Статус Gate G0 остаётся **BLOCKED — technical evidence pending**: необходимы проверка существующих БД и данных, schema extension design, фиксация C1 SHA и lockfile/CI, а также ETL dry-run на изолированной копии. Никаких production/staging изменений в этом пакете не выполнялось.


Gate G0 считается завершённым только если:

1. ADR-007 принят владельцем; конфликтующие положения handoff ADR-001/ADR-002 reconciled.
2. Нет двух противоречащих активных архитектурных решений.
3. Назначены ровно одна целевая backend линия, одна frontend линия и один schema authority.
4. Подтверждены актуальные commit SHA и staging baseline.
5. Есть schema parity report и route/OpenAPI gap inventory.
6. Есть ETL mapping с provenance и описанными потерями/преобразованиями; dry-run plan проверяем.
7. Есть frontend baseline, mock/demo inventory и воспроизводимая install/build strategy.
8. Есть tenant/auth security contract и негативные тестовые сценарии для доступа к чужой организации и admin без сессии.
9. Есть backlog Этапа 1 с зависимостями, acceptance criteria и планом rollback.
10. Ни один production/staging ресурс и данные не изменены в рамках Gate G0.

## 6. Обязательные тесты и доказательства для последующих этапов

Это не требование выполнить сейчас, а обязательный набор для соответствующих реализационных PR:

- unauthenticated admin request → 401;
- partner A cannot read/update partner B resource → 403/404;
- repeated request with same idempotency key → one logical operation;
- repeated webhook event ID → one processing result;
- migration deploy to clean PostgreSQL + schema parity/invariants;
- OpenAPI operations correspond to implemented routes or are explicitly marked planned;
- no real dashboard metrics without backend source;
- demo flows are visibly labelled and do not persist production data;
- ETL preserves counts, provenance, media attribution and expected category mapping.

## 7. Deliverables

- [ADR-007 — согласование runtime, frontend и схемы](../adr/ADR-007-architecture-reconciliation.md)
- [Карта переноса данных](DATA-MIGRATION-MAP.md)


1. Approved ADR-002 (or documented rejection/change request).
2. Architecture source-of-truth matrix.
3. Current-state baseline report.
4. Schema parity and route/OpenAPI gap reports.
5. ETL mapping and dry-run/rollback design.
6. Frontend baseline and mock/demo inventory.
7. Auth/tenant security contract.
8. Ordered implementation backlog for Stage 1.

## 8. Definition of Done

Документальный Gate G0 закрыт, когда все deliverables проверены и критерии §5 выполнены. После этого владелец отдельно разрешает начало Этапа 1. Закрытие Gate G0 не означает, что маркетплейс готов к продажам или production.
