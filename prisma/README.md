# Prisma и тестовый seed

## Предпосылки

- Node.js 22+
- PostgreSQL 16+
- `@prisma/client` и Prisma CLI 6.19.x
- TypeScript runner (например, `tsx`) для запуска seed

В репозитории пока нет полного application package manifest. Подрядчик должен добавить зависимости в общий `package.json` при создании Next.js-приложения; этот документ не объявляет готовый runtime приложения.

## Проверка схемы

```bash
export DATABASE_URL='postgresql://postgres:postgres@localhost:5432/rusturisto'
npx prisma@6.19.0 validate --schema prisma/schema.prisma
```

## Применение SQL baseline

```bash
psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f database/migrations/0001_init.sql
```

## Запуск seed

Seed намеренно отказывается запускаться, если `APP_ENV` не равен `local` или `test`. Он создаёт синтетические записи и disabled-пользователей без пригодных для входа паролей.

```bash
APP_ENV=local npx tsx prisma/seed.ts
```

Для запуска требуется сгенерированный Prisma Client (`npx prisma generate`). Seed идемпотентен по стабильным UUID и уникальным ключам ролей/permissions.

## Ограничения, которые остаются явными

1. Seed не загружает реальные файлы в S3; media rows — только тестовые метаданные.
2. Полиморфная связь feedback.subject_type/subject_id проверяется CHECK-ограничением для общего обращения и сервисной логикой для place/route. PostgreSQL FK на оба типа объектов отсутствует.
3. Частичный уникальный индекс place_media_one_cover_uq и expression index users_email_lower_uq поддерживаются SQL, но не выражены в Prisma schema. Не удалять их при последующей генерации миграций.
4. CI должен запускать `prisma validate`, `prisma generate`, два последовательных seed-run и проверки SQL-native индексов/ограничений на чистой PostgreSQL 16. Результат фиксируется только по завершённому run.
5. SQL baseline проверен на чистом PostgreSQL 16 в GitHub Actions; это не заменяет проверку rollback, staging upgrade и backup/restore.
