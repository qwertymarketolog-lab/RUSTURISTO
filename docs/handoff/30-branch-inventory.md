# Реестр веток RUSTURISTO — первичная инвентаризация по аудиту

**Дата фиксации:** 2027-01-02  
**Назначение:** устранить противоречие H-01 и не потерять существующие наработки.  
**Ограничение:** это первичная инвентаризация названий веток и выборочных файлов, а не code review. Ни одна ветка не удалялась, не сливалась и не объявлялась архивной.

| Ветка | Что подтверждено | Чего пока не знаем | Действие до ADR |
|---|---|---|---|
| `handoff/site-development-spec-v1` | OpenAPI 3.1, Prisma schema/seed, SQL migration, SQL tests, CI, handoff docs; PR #10 Draft | фактическое состояние runtime вне ветки | сохранить как handoff baseline |
| `product/public-deployment` | README: Node.js 22, Express 5, PostgreSQL 17, API endpoints, UNESCO data import, tests, Render Blueprint; package.json подтверждает зависимости | полный аудит исходников, безопасность, качество миграций 001–004, совместимость с целевым контрактом | сохранить; провести отдельный read-only review |
| `product/backend-foundation` | ветка существует | содержимое и отличие от public-deployment | получить HEAD, tree, diff, CI |
| `product/catalog-data-mobile` | ветка существует | содержимое и отличие от других product branches | получить HEAD, tree, diff, CI |
| `product/tourism-catalog` | ветка существует | содержимое и отличие от других product branches | получить HEAD, tree, diff, CI |
| `product/roadmap-v1` | ветка существует | содержимое и отличие от других product branches | получить HEAD, tree, diff, CI |
| `work/c1-improved-2026-12-12` | README/package.json: Next.js 14.2.15, React 18, MapLibre; прототип с demo data | качество компонентов, тесты, дизайн/доступность, полный diff | сохранить; оценить перенос UI |
| `work/fe-0-foundation` | README/package.json указывают на ту же основу Next.js; package manifest совпадает с work/c1 на проверенных полях | идентичность полного дерева/HEAD и уникальные изменения | сравнить diff и выбрать источник |
| `docs/product-architecture-v1.0` | ветка существует | содержимое и статус документов | проверить, не содержит ли более поздних утверждённых решений |

## Зафиксированные файлы и признаки

- `product/public-deployment/README.md`: описывает backend Express 5, PostgreSQL 17, API, 23 объекта UNESCO в исходном наборе, import pipeline и Render deployment blueprint. README уточняет, что постоянная production БД и внешний API URL ещё не развёрнуты.
- `product/public-deployment/package.json`: Node >=22, Express 5.1.0, pg 8.16.3, cors, helmet, dotenv, supertest; scripts start/dev/test/check/db:migrate/data:import.
- `product/public-deployment/render.yaml`: service branch указывает на product/public-deployment; DATABASE_URL задаётся отдельно; наличие blueprint не означает, что deployment выполнен.
- `work/c1-improved-2026-12-12/package.json`: Next 14.2.15, React 18.3.1, MapLibre 4.7.1; demo data, no backend.
- `work/fe-0-foundation/package.json`: на просмотренных полях совпадает с work/c1; полного сравнения файлов не делали.
- `handoff/site-development-spec-v1`: текущая документационная спецификация и Prisma/SQL baseline, не runtime приложения.

## Правила

1. Ветки сохраняются до решения владельца.
2. Сначала фиксируются branch HEAD SHA, общий предок, diffstat, список файлов, CI, тесты, лицензии и секреты; затем выбирается keep/reuse/rewrite/archive.
3. Сходство README или package.json не доказывает идентичность веток.
4. Не сливать две схемы БД автоматически.
5. Не считать Render Blueprint доказательством работающего production.
6. Решение по стеку и миграциям записать отдельным ADR с датой и утверждающим.
