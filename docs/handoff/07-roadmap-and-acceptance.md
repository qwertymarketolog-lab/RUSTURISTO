# 07. Дорожная карта разработки, зависимости и приёмка

## 1. Дорожная карта

Сроки и стоимость определяет подрядчик после discovery. Ниже — последовательность этапов, не обещание календарной длительности.

```mermaid
flowchart TD
  A[0. Discovery и решения] --> B[1. UX/UI и прототип]
  B --> C[2. Архитектура и foundation]
  C --> D[3. Каталог объектов]
  D --> E[4. Маршруты и аудиоплеер]
  E --> F[5. CMS и редакционный workflow]
  F --> G[6. QA, безопасность, SEO]
  G --> H[7. Staging acceptance]
  H --> I[8. Production release]
  I --> J[9. Поддержка и измерение MVP]
```

## 2. Этапы и deliverables

### Этап 0 — Discovery
Deliverables:
- утверждённые MVP scope и исключения;
- пилотный регион и аудитории;
- подтверждённые контакты/реквизиты;
- карта контента и источников;
- выбор стека с ADR;
- оценка работ, рисков и стоимости эксплуатации;
- юридический список блокеров.

Exit criteria: все решения-блокеры из документа 09 имеют владельца и статус.

### Этап 1 — UX/UI
Deliverables:
- sitemap и user flows;
- wireframes ключевых экранов;
- визуальное направление и дизайн-система;
- desktop/mobile макеты;
- кликабельный прототип;
- accessibility review.

Exit criteria: основатель согласовал ключевые сценарии и визуальную концепцию.

### Этап 2 — Engineering foundation
Deliverables:
- репозиторий и branching strategy;
- CI/CD, environments, secrets;
- БД и миграции;
- auth/RBAC для CMS;
- базовая дизайн-система;
- logging, error handling, backups.

Exit criteria: staging развёрнут, базовые quality gates работают.

### Этап 3 — Каталог и страницы
Deliverables:
- публичная главная;
- поиск/фильтры;
- карточки объектов;
- категории и регионы;
- SEO.

Exit criteria: редактор может создать объект, опубликовать, а посетитель найти и открыть его.

### Этап 4 — Маршруты и аудио
Deliverables:
- каталог маршрутов;
- маршрут с упорядоченными точками;
- карта (если провайдер утверждён);
- audio player и transcript;
- graceful fallback при ошибке карты/аудио.

Exit criteria: пользователь может пройти сценарий вручную от каталога до воспроизведения/чтения точки.

### Этап 5 — CMS и операции
Deliverables:
- редакторы объектов и маршрутов;
- медиа-библиотека;
- workflow статусов;
- очередь обращений;
- audit log.

Exit criteria: контентный цикл выполняется без прямого изменения БД/кода.

### Этап 6 — QA и release readiness
Deliverables:
- тестовый отчёт;
- исправленные P0/P1 дефекты;
- security checklist;
- accessibility review;
- SEO validation;
- restore test;
- runbook и обучение администратора.

Exit criteria: критерии приёмки ниже выполнены.

## 3. Рекомендуемая декомпозиция задач

Epic A — Discovery / product decisions  
Epic B — UX/UI / design system  
Epic C — Platform foundation / CI/CD  
Epic D — Public catalog / search  
Epic E — Place detail / SEO  
Epic F — Routes / map / audio  
Epic G — CMS / RBAC / publishing  
Epic H — Feedback / moderation  
Epic I — QA / security / observability  
Epic J — release / documentation / training

Подрядчик декомпозирует эпики на issue с Definition of Done, оценкой, зависимостями и тестами.

## 4. Матрица приёмки

| ID | Проверка | Ожидаемый результат |
|---|---|---|
| AC-01 | Открыть главную на mobile/desktop | Нет overflow, ключевые CTA доступны |
| AC-02 | Поиск по известному объекту | Релевантная карточка в результатах |
| AC-03 | Неуспешный поиск | Понятное empty state |
| AC-04 | Фильтр по региону/категории | Результаты соответствуют фильтрам, URL обновлён |
| AC-05 | Открыть объект | Все заполненные данные корректно отображены |
| AC-06 | Неопубликованный объект | Не доступен через публичный API/URL |
| AC-07 | Открыть маршрут | Точки отображаются в заданном порядке |
| AC-08 | Аудио недоступно | Текстовая альтернатива/понятное состояние |
| AC-09 | Отправить обращение | Сервер сохраняет, UI подтверждает |
| AC-10 | Спам/невалидная форма | Запрос отклонён без утечки данных |
| AC-11 | Editor публикует контент | Разрешено только при соответствующем permission |
| AC-12 | Moderator пытается изменить объект | Backend возвращает 403 |
| AC-13 | Смена slug | Старый URL перенаправляет на новый |
| AC-14 | SEO | title/description/canonical/sitemap корректны |
| AC-15 | Keyboard-only | Все ключевые сценарии доступны |
| AC-16 | API/DB failure | Понятная ошибка, нет утечки stack trace |
| AC-17 | Backup restore | Восстановление выполнено по runbook |
| AC-18 | Production secrets | Нет секретов в репозитории и клиентском bundle |

## 5. Тестовая стратегия

- Unit: доменная логика, валидация, permissions.
- Integration: API + DB + storage.
- E2E: поиск, карточка, маршрут, аудио, форма, CMS publication.
- Accessibility: автоматизированная проверка + ручная клавиатура/screen reader.
- Security: dependency scan, auth/RBAC tests, input validation, rate limits.
- Performance: основные маршруты и мобильные профили.
- Regression: smoke suite перед каждым релизом.

## 6. Передаваемые артефакты

Подрядчик обязан передать:
- исходный код и права доступа к репозиторию;
- инструкции local setup;
- env.example без секретов;
- миграции и seed fixtures;
- OpenAPI/API docs;
- архитектурные ADR;
- тесты и отчёт;
- Figma и design tokens (если дизайн выполнялся подрядчиком);
- deployment/runbook/backup restore guide;
- список сторонних сервисов, тарифов и владельцев аккаунтов;
- перечень известных ограничений и технического долга;
- обучение администратора и гарантийный период, согласованный договором.
