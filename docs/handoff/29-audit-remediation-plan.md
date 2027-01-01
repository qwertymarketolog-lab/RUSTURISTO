# RUSTURISTO — проектный план устранения замечаний независимого аудита

**Версия:** 1.0  
**Дата:** 2027-01-02  
**Статус:** рабочий план; не является утверждением архитектурных решений владельца и не разрешает production/платные операции.  
**Основание:** [28 — независимый технический аудит](28-independent-technical-audit.md), проведённый Claude 2027-01-02, read-only, PR #10.  
**Рабочая ветка документации:** `docs/audit-remediation-plan-v1`.

## 1. Цель

Сохранить аудиторский отчёт в репозитории, связать каждое замечание с планом исправления, зафиксировать исходное состояние веток и подготовить проверяемую последовательность работ. Не смешивать документальные исправления с изменениями runtime и БД.

**Исходная оценка:** NOT READY. Все AT-01…AT-18 — неисполнены. Наличие зелёного CI по OpenAPI/SQL/Prisma baseline не означает готовность приложения.

## 2. Принципы управления изменениями

1. Отчёт аудитора сохраняется неизменённым по смыслу; исправления не переписывают историю аудита.
2. Любое замечание закрывается только при наличии ссылки на commit/PR, теста или другого воспроизводимого evidence.
3. Статусы: Open, In progress, Fixed — pending verification, Verified, Accepted risk, Blocked, Not applicable.
4. «Fixed» без независимой проверки не считается закрытым.
5. Не менять production, не создавать платные ресурсы, не подключать внешние провайдеры и не выполнять deployment без отдельного согласия владельца.
6. Не удалять и не архивировать ветки до решения владельца и фиксации их содержимого.
7. Не выполнять merge PR #10 автоматически.
8. Не объявлять AT passed без запуска на реализованном приложении/staging с evidence.

## 3. Архитектурный decision gate — до кодовых миграций

Аудит выявил несколько конкурирующих реализаций. Сначала требуется ADR владельца.

### 3.1 Реестр обнаруженных линий разработки

| Ветка | Подтверждённое содержимое | Статус для целевого продукта | Требуемое решение |
|---|---|---|---|
| `handoff/site-development-spec-v1` | OpenAPI 3.1, Prisma schema/seed, SQL baseline, handoff docs, CI | Текущий документальный/контрактный baseline; PR #10 Draft | Сохранить как базу спецификации до согласования ADR |
| `product/public-deployment` | Node.js 22, Express 5, PostgreSQL 17, API, тесты, data import, Render Blueprint | Отдельная backend-линия; аудит кода не выполнялся | Взять / переписать / архивировать — решение владельца |
| `product/backend-foundation` | Ветка обнаружена поиском; состав и diff отдельно не проверены | Не оценён | Инвентаризировать |
| `product/catalog-data-mobile` | Ветка обнаружена поиском; состав и diff отдельно не проверены | Не оценён | Инвентаризировать |
| `product/tourism-catalog` | Ветка обнаружена поиском; состав и diff отдельно не проверены | Не оценён | Инвентаризировать |
| `product/roadmap-v1` | Ветка обнаружена поиском; состав и diff отдельно не проверены | Не оценён | Инвентаризировать |
| `work/c1-improved-2026-12-12` | Next.js 14 / React 18 frontend prototype, demo data | UI-прототип; аудит кода не выполнялся | Взять / переписать / архивировать |
| `work/fe-0-foundation` | README и package.json указывают на ту же основу Next.js; полный diff не проверен | Основа frontend; аудит кода не выполнялся | Сопоставить с work/c1 и выбрать |
| `docs/product-architecture-v1.0` | Ветка обнаружена поиском; содержимое не проверено | Не оценён | Инвентаризировать |

> Полный список 25 branch refs и HEAD SHA на 2027-01-02 приведён в [30 — расширенном реестре веток](30-branch-inventory.md). Реестр содержит tree inventory и выборочные подтверждения, но не является полным code/security review. H-01 остаётся Open до сравнения всех содержательных линий и утверждения ADR владельцем.

### 3.2 Вопросы ADR, требующие решения владельца

- Целевой runtime: Next.js modular monolith, Express API или иной согласованный вариант.
- Судьба каждой ветки и возможность переиспользовать код.
- PostgreSQL target version и целевое окружение CI.
- Один источник истины миграций. Если выбран Prisma Migrate — baseline и сохранение SQL-only CHECK, partial/expression indexes должны быть проверены.
- Мобильный прототип: исходник для переноса UI или только визуальный референс.
- Границы MVP и соответствующие D-01…D-15.

**Рекомендация команды для обсуждения, не принятое решение:** целевой модульный монолит Next.js + TypeScript + PostgreSQL + Prisma соответствует ADR-001/002. Express-реализацию следует рассмотреть как источник отдельных проверенных компонентов/данных, а не автоматически сливать с целевым runtime. Окончательное решение — только отдельный ADR, утверждённый владельцем.

**Gate G0:** не начинать необратимую переработку миграций и слияние runtime до утверждения ADR и реестра веток.

## 4. Очерёдность работ

### Этап 0 — сохранить доказательства и привести документацию в порядок
**Замечания:** H-01, M-10; также общая цепочка аудита.  
**Работы:**
- добавить архивную Markdown-копию аудита;
- добавить этот план и реестр веток;
- исправить ссылки и статусные формулировки в индексах handoff;
- проверить актуальные SHA, PR #10, CI run и отличать baseline SHA от текущего HEAD;
- обозначить все 18 AT как Not executed.
**Выход:** связанный набор документов и traceability register.  
**Приёмка:** документы доступны из README; ни одна историческая CI-ссылка не выдаётся за доказательство текущего HEAD.

### Этап 1 — архитектурное решение и судьба существующего кода
**Замечания:** H-01, H-07, M-10.  
**Работы:**
- инвентаризировать все ветки с кодом;
- провести read-only сравнение фронтенда и backend по функциональности, качеству, тестам, лицензиям и зависимости;
- подготовить ADR выбора runtime, БД и миграционного процесса;
- определить единый source of truth для схемы и процедуру baseline.
**Выход:** утверждённый ADR, веточный реестр с решениями, план безопасного переноса.  
**Приёмка:** одна целевая архитектура и одна миграционная цепочка; ни одна ветка не удалена без отдельного решения.

### Этап 2 — решения владельца и правовые ограничения
**Замечания:** M-08 и открытые риски аудита.  
**Работы:** закрыть/явно отложить D-01…D-15; определить пилот, оператора персональных данных, регион хранения, сроки retention/удаления, права на контент и аудио, юридические тексты, бюджет, провайдеров и backup/RPO/RTO.  
**Выход:** decision log с владельцем, датой и статусом.  
**Приёмка:** юридически и инфраструктурно блокирующие решения не оставлены в статусе «по умолчанию разрешено».

### Этап 3 — безопасность, аутентификация и доступ
**Замечания:** H-02, H-09, M-06, M-08.  
**Работы:**
- ADR по сессиям, cookie, срокам, отзыву, CSRF, login throttling и политике MFA;
- OpenAPI: login/logout/current session/CSRF;
- единая матрица endpoint → permission → role + object-level rules;
- правила защиты от IDOR/BOLA, XSS, секретов и логирования;
- retention, доступ к contact и удаление персональных данных.
**Выход:** auth/security ADR, permission matrix, обновлённый API contract, security tests.  
**Приёмка:** тесты 401/403/429, CSRF, объектной изоляции и матрица ролей для всех admin endpoints.

### Этап 4 — модель данных и CMS workflow
**Замечания:** H-05, H-06, H-08, M-02…M-05, L-01…L-03, I-02.  
**Работы:**
- безопасный транзакционный reorder с тестом swap и конкурентного reorder;
- slug history/redirect и контракт 301;
- content revisions/draft editing/restore без изменения публичной опубликованной версии до повторной публикации;
- append-only audit log;
- инварианты публикации, media MIME/signature/rights;
- trim/валидация feedback, корректные FK и subject linkage;
- updated_at и optimistic concurrency/version/ETag;
- циклы регионов, индексы FK/FTS, удаление дублирующего индекса;
- seed fixtures, соответствующие правилам публикации и лицензирования.
**Выход:** миграции, Prisma schema, сервисные правила, integration/negative tests.  
**Приёмка:** свежая БД проходит migrate; проверки индексов/constraints; reorder, slug redirect, revision, audit immutability и publication guards доказаны тестами.

### Этап 5 — полнота OpenAPI и API contracts
**Замечания:** H-03, H-04, M-01, M-06, M-07, M-11, M-12.  
**Работы:**
- CRUD регионов и категорий, административные GET по ID;
- управление пользователями/ролями в пределах утверждённого scope;
- недостающие поля Place/Route/RoutePoint и серверные status transitions;
- отдельные PATCH-схемы;
- фильтр тематики и сортировка маршрутов с детерминированным tie-breaker;
- единый перечень HTTP-ошибок, 401/403/404/409/413/415/422/429/500, Retry-After;
- Idempotency-Key и численный rate limit для feedback;
- upload max size, allowlist MIME и проверка file signature.
**Выход:** OpenAPI, синхронизированные API/data/UI matrix и contract tests.  
**Приёмка:** lint без warnings; автоматические contract tests на все новые и изменённые операции.

### Этап 6 — воспроизводимый CI и supply-chain controls
**Замечания:** M-09, L-04, I-01.  
**Работы:**
- package manifest и lockfile для выбранного runtime;
- pinning GitHub Actions по полным commit SHA;
- минимальные workflow permissions;
- dependency/security scans и secret scan;
- allowlist DB host для seed наряду с APP_ENV;
- полная сверка seed counts/содержимого и повторный seed;
- миграция на пустой БД, Prisma validate/generate/migrate deploy (если Prisma Migrate утверждён), SQL indexes/checks verification.
**Выход:** CI pipeline и отчёт воспроизводимости.  
**Приёмка:** clean checkout запускает build, lint, typecheck, unit/contract/integration tests, migration/seed checks и security scans; warning разобран и документирован.

### Этап 7 — вертикальный срез приложения
**Замечания:** H-10.  
**Работы:** реализовать и покрыть тестами путь login → создание/редактирование объекта → review/publish → публичный каталог. Подключить CMS и публичный UI.  
**Выход:** работающий локальный runtime и тестовая среда.  
**Приёмка:** integration/E2E тесты; демонстрация сценария; отсутствие подмены runtime документационными тестами.

### Этап 8 — staging, AT и повторный независимый аудит
**Замечания:** все High/Medium/Low, AT-01…AT-18.  
**Работы:** staging, исполнение AT с evidence, security review, accessibility, provider failure tests, backup restore test, performance smoke test, независимый read-only re-audit.  
**Выход:** отчёт по каждому AT, evidence bundle, re-audit report.  
**Приёмка:** нет открытых High; Medium исправлены или явно приняты владельцем с обоснованием; все применимые AT исполнены; restore доказан; повторный аудит подтверждает READY WITH CONDITIONS либо READY.

## 5. Реестр замечаний и контроль закрытия

| ID | Приоритет | Статус | Поток работ | Критерий закрытия |
|---|---|---|---|
| H-01 | High | Open | Этап 1 | все ветки инвентаризированы, ADR выбора/судьбы утверждён |
| H-02 | High | Open | Этап 3 | auth/CSRF contract + security tests |
| H-03 | High | Open | Этап 5 | полный taxonomy/admin CRUD + API scenario |
| H-04 | High | Open | Этап 5 | все обязательные поля/переходы записываемы и проверены |
| H-05 | High | Open | Этап 4 | revision workflow и тесты переходов |
| H-06 | High | Open | Этап 4 | reorder swap/concurrency integration tests |
| H-07 | High | Open | Этап 1, 4 | один migration source; пустая БД migrate успешно |
| H-08 | High | Open | Этап 4 | slug history и redirect 301 test |
| H-09 | High | Open | Этап 3 | единая permission matrix и role/object tests |
| H-10 | High | Open | Этап 7 | runtime + исполняемые интеграционные/E2E тесты |
| M-01 | Medium | Open | Этап 5 | PATCH одного поля проходит contract test |
| M-02 | Medium | Open | Этап 4 | trim, subject validation/FK, negative tests |
| M-03 | Medium | Open | Этап 4 | UPDATE/DELETE audit запрещены тестом |
| M-04 | Medium | Open | Этап 4 | publication/media invariants доказаны |
| M-05 | Medium | Open | Этап 4 | updated_at/version concurrency tests |
| M-06 | Medium | Open | Этап 5 | полные ответы/ошибки и lint rules |
| M-07 | Medium | Open | Этап 5 | topic filter и route sorting tests |
| M-08 | Medium | Open | Этап 2, 3 | retention/erasure/access rules и tests |
| M-09 | Medium | Open | Этап 6 | lockfile, SHA pinning, permissions, scans, full CI |
| M-10 | Medium | Open | Этап 0 | документация согласована с актуальными SHA/решениями |
| M-11 | Medium | Open | Этап 5 | Idempotency-Key и duplicate request test |
| M-12 | Medium | Open | Этап 5 | upload size/MIME/signature tests 413/415 |
| L-01 | Low | Open | Этап 4 | нет дублирующего индекса, pg_indexes evidence |
| L-02 | Low | Open | Этап 4 | FK/FTS indexes, EXPLAIN evidence |
| L-03 | Low | Open | Этап 4 | self-parent/cycle negative tests |
| L-04 | Low | Open | Этап 6 | seed rejects unapproved DB host |
| I-01 | Info | Open | Этап 6 | dependency scan по lockfile и triage |
| I-02 | Info | Open | Этап 4 | fixtures удовлетворяют source/rights/verification invariants |

## 6. Definition of Done для каждого изменения

- Ссылка на замечание аудита и связанное требование.
- Обновлённая спецификация/ADR при изменении контракта или решения.
- Реализация в отдельном PR, если изменение кодовое.
- Автоматический тест, который до исправления воспроизводил проблему.
- CI run с SHA commit, status и ссылкой на evidence.
- Проверка обратной совместимости миграции/API.
- Обновлённая traceability matrix.
- Статус Verified выставляется только после проверки evidence.

## 7. Что не входит в автоматическое разрешение

Этот план не утверждает архитектуру, бюджет, сроки, оператора ПДн, data region, хостинг, коммерческий запуск, production deploy, внешние платные сервисы или удаление веток. Такие действия требуют отдельных решений владельца.

## 8. Следующий исполнимый шаг

Завершить этап 0 и подготовить для владельца короткий ADR-пакет: сравнение существующих веток, варианты целевой архитектуры, единая миграционная стратегия и последствия каждого варианта. После утверждения G0 перейти к этапу 1 и только затем менять runtime/schema.
