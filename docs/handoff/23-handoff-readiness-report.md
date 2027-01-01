# 23. Отчёт готовности технического handoff

**Срез:** 2027-01-01.  
**Ветка:** `handoff/site-development-spec-v1`.  
**Назначение:** фиксирует проверяемые результаты и открытые блокеры; не является подтверждением готовности production-системы.

## Статус этапов

| Этап | Результат | Статус |
|---|---|---|
| 1. OpenAPI | OpenAPI 3.1 lint прошёл в GitHub Actions на run 53180009729; CMS endpoints расширены | Частично: повторно проверить после последних правок |
| 2. Prisma schema | Создана полная базовая модель основных таблиц и связей | Частично: первый CI validate завершился ошибкой; исправления внесены, повторный зелёный прогон не подтверждён |
| 3. SQL + seed | SQL 0001 применился на чистом PostgreSQL 16; добавлен идемпотентный локальный seed | Частично: seed не запускался против Prisma Client; schema/SQL drift и special indexes требуют проверки |
| 4. CMS API | Добавлены контракты маршрутов, точек, медиа, модерации, ролей, аудита | Частично: payload/response schemas ряда CMS endpoints ещё требуют детализации |
| 5. Сквозная сверка | Есть API/data/UI matrix и 18 acceptance scenarios | Частично: нет исполняемых contract/e2e тестов и staging |
| 6. Финальная передача | Документы, ADR, SQL, Prisma, seed, OpenAPI, CI и backlog | Не готово к production handoff до закрытия блокеров ниже |

## Подтверждённые проверки

- Redocly CLI lint для OpenAPI 3.1 — success в run 53180009729.
- SQL migration 0001 — success на PostgreSQL 16 в том же run.
- Prisma validate в этом run — failure из-за оставшихся ссылок на ContentStatus; после этого внесено исправление. Повторный результат отсутствует.

## Открытые блокеры

1. Получить свежий зелёный CI для OpenAPI, SQL migration и Prisma validate.
2. Проверить seed с реальным Prisma Client на чистой локальной/test БД и повторный идемпотентный запуск.
3. Сравнить introspected PostgreSQL schema с Prisma schema; сохранить expression/partial indexes, которые Prisma не описывает.
4. Разрешить referential integrity для feedback subject: сервисная проверка либо отдельные FK nullable columns + CHECK.
5. Довести CMS response/request schemas, RBAC permission matrix, pagination, CSRF, upload completion и media association contracts.
6. Добавить исполняемые OpenAPI contract tests и e2e tests для AT-01…AT-18.
7. Завершить mobile и CMS макеты в Figma; текущий дизайн handoff не покрывает эти области.
8. Утвердить хостинг/регион, backup/RPO/RTO, карту и email providers, retention и правовые тексты, пилотный регион/языки.
9. Обновить оценки подрядчика после подтверждения перечисленных решений.

## Что подрядчик может делать сейчас

- Оценивать и планировать реализацию модульного монолита Next.js/TypeScript + PostgreSQL/Prisma.
- Подготовить окружение и доменные модули на основе ADR 17.
- Использовать OpenAPI и Prisma как рабочие проектные контракты с учётом пометок и ограничений этого отчёта.

## Что нельзя считать утверждённым

- Production hosting, провайдеры, SLA, бюджет и сроки.
- Полноту UX/UI и доступность CMS/mobile макетов.
- Рабочую аутентификацию/RBAC, upload pipeline и модерацию: это контракт, не реализация.
- Юридическое разрешение на коммерческий запуск, платежи, бронирование или торговлю.
