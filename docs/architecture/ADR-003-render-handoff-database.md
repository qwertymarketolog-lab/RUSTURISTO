# ADR-003: целевая база данных и стратегия подготовки Render

**Статус:** принято владельцем для дальнейшей реализации; deployment не разрешён автоматически  
**Дата:** 2027-01-02  
**Область:** выбор источника истины для схемы БД и подготовка облачного размещения RUSTURISTO

## 1. Решение владельца

Владелец проекта утвердил использовать handoff-модель данных из `prisma/schema.prisma` и соответствующую SQL-миграцию `database/migrations/0001_init.sql` как основу новой рабочей базы RUSTURISTO.

Это решение фиксирует направление архитектуры, но само по себе **не означает**, что схема уже production-ready, что runtime завершён или что разрешено создание платных ресурсов, импорт данных либо production deployment.

## 2. Источник истины и миграции

1. Целевая модель данных — Prisma schema в handoff-линии.
2. SQL baseline должен быть сверён с Prisma schema на пустой одноразовой PostgreSQL той же major-версии, которая будет закреплена для CI/staging.
3. После baseline должен существовать один авторитетный migration workflow. Если выбран Prisma Migrate, миграции должны быть оформлены в `prisma/migrations/`; нельзя одновременно запускать независимую SQL migration chain.
4. SQL-only constraints, partial/expression indexes, CHECK constraints и поведение FK должны быть сохранены и проверены после Prisma migration generation/baseline.
5. Seed должен быть идемпотентным, безопасным по target environment и не должен автоматически публиковать непроверенные данные.

## 3. Правила по Express-линии

1. Express-схема и importer из `product/public-deployment` не являются источником истины для новой БД.
2. Запрещено запускать `npm run data:import` из Express-линии на целевой handoff-БД.
3. Не переносить автоматически одноимённые таблицы: совпадение названий не означает семантическую эквивалентность.
4. Проверенные данные и полезные концепции Express могут быть перенесены только отдельным, документированным ETL/migration plan с field mapping, provenance, licensing/attribution, moderation/publication rules и reconciliation report.
5. До закрытия инфраструктурной инвентаризации нельзя утверждать, что Express production DB отсутствует. Если она будет обнаружена, её данные сохраняются и оцениваются отдельно; ничего не перезаписывать.

## 4. Целевая инфраструктура (предложение)

- GitHub — исходный код, pull requests и CI.
- Render Web Service — runtime API после завершения runtime readiness.
- Managed PostgreSQL — отдельный ресурс; провайдер и регион должны быть утверждены до создания.
- GitHub Pages / иной frontend hosting — отдельный frontend deployment после подтверждения публичного API URL и CORS.
- Секреты передаются только через защищённые поля провайдеров и GitHub Actions secrets; никогда не коммитятся и не отправляются в чат.

Render Blueprint не должен содержать секретов и не должен запускать импорт каталога при каждом старте. Production миграции выполняются контролируемым release step после backup/restore и migration verification. Первый deployment — staging или отдельная пустая тестовая БД.

## 5. Блокирующие условия до deployment

- [ ] Определить и закрепить runtime branch, содержащую фактический сервер, API routes, tests и build scripts; handoff документационная ветка сама по себе не является deployable app.
- [ ] Проверить наличие `package-lock.json` и воспроизводимость `npm ci` на чистом checkout.
- [ ] Зафиксировать поддерживаемую версию PostgreSQL и проверить CI/staging на той же major-версии.
- [ ] Выполнить полную Prisma schema validation и generate.
- [ ] Сверить SQL baseline и Prisma schema на одноразовых пустых БД; подтвердить constraints, indexes, FK и extensions.
- [ ] Определить единый migration authority и повторно проверить миграции с нуля и повторное применение.
- [ ] Проверить seed идемпотентно дважды, включая counts и отсутствие несанкционированной публикации.
- [ ] Реализовать/проверить health и readiness endpoints, graceful shutdown, TLS, connection pooling, CORS allowlist, error handling и resource limits.
- [ ] Проверить runtime integration/contract tests; документационные и schema-only проверки не считать runtime readiness.
- [ ] Провести inventory возможных прежних БД, secrets, backups, Docker volumes и ручных импортов.
- [ ] Утвердить провайдера/регион, тариф/бюджет, backup policy, restore drill, RPO/RTO и ответственного оператора.
- [ ] Подготовить staging rollout и rollback plan; production — только после успешной приёмки.

## 6. Запреты на текущем этапе

До отдельного подтверждения владельца и выполнения gate выше:

- не создавать платные Render/Neon ресурсы;
- не подключать production credentials;
- не запускать Express importer;
- не запускать миграции на существующих или неизвестных БД;
- не менять и не удалять PR #10 или PR #25;
- не сливать deployment branch;
- не объявлять проект готовым к production.

## 7. План ближайших инженерных работ

1. Провести read-only inventory runtime branches и выбрать фактический runtime, совместимый с handoff schema.
2. Сформировать согласованный backend implementation branch без cherry-pick Express migrations/importer.
3. Добавить lockfile и reproducible CI; выполнить clean install/build/test.
4. Завершить Prisma/SQL parity и выбрать единственный migration workflow.
5. Реализовать безопасный seed и тесты повторного запуска.
6. Подготовить Render Blueprint для staging и отдельный контролируемый migration/release workflow.
7. Подключить тестовую БД и выполнить smoke/contract tests.
8. Подготовить frontend config после подтверждения API URL.

## 8. Критерий принятия ADR

ADR-003 фиксирует архитектурное направление: handoff Prisma + SQL — основа целевой модели данных; Express schema/importer не используются напрямую. Все перечисленные deployment gates остаются обязательными и должны закрываться проверяемыми evidence в отдельных PR/CI runs.
