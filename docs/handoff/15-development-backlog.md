# 15. Backlog разработки и критерии задач

**Статус:** стартовый backlog для оценки. Приоритеты отражают текущий MVP-документ, а не подтверждённый бюджет или календарный план. Story points/часы намеренно не назначены до discovery.

## 1. Правила ведения

Каждая задача в трекере должна иметь:
- ID и epic;
- user story / технический результат;
- приоритет P0/P1/LATER;
- зависимости;
- acceptance criteria;
- тестовый уровень;
- оценку исполнителя;
- owner и статус;
- ссылку на решение/ADR, если меняется архитектура или scope.

Definition of Ready: входные данные и решение доступны, критерии проверяемы, зависимости известны. Definition of Done: код reviewed, тесты проходят, документация обновлена, нет секретов, критерии приёмки продемонстрированы.

## 2. Epics и задачи

### EPIC A — Discovery и решения

- A-01 Утвердить пилотную географию и стартовый набор категорий. **P0 / блокер.** AC: зафиксирован регион, страны/границы и критерии включения объектов.
- A-02 Утвердить языки MVP. **P0 / блокер.** AC: определён основной язык и политика будущей локализации.
- A-03 Утвердить поля карточки и правила проверки. **P0.** AC: каждое поле помечено required/optional, источник и срок актуальности определены.
- A-04 Утвердить модель контента и публикации. **P0.** AC: назначены редактор, проверяющий и publisher; статусы и права согласованы.
- A-05 Утвердить оператора, контакты и legal copy. **P0 / блокер запуска форм.** AC: ответственный и юридически проверенные тексты определены.
- A-06 Утвердить бренд и права на материалы. **P0.** AC: получены логотип/гайд или разрешена разработка концепции; права на media подтверждены.
- A-07 Выбрать stack/auth/hosting/map/media/analytics через ADR. **P0 / блокер реализации.** AC: ADR подписаны владельцем продукта/техлидом.

### EPIC B — UX/UI и frontend foundation

- B-01 Создать responsive wireframes для публичных P0-экранов. **P0.** AC: состояния loading/empty/error/mobile описаны и приняты.
- B-02 Создать UI tokens и reusable components. **P0.** AC: цвета, типографика, spacing, buttons, forms, cards документированы.
- B-03 Реализовать app shell, header/footer и routing. **P0.** AC: публичные URL открываются напрямую и работают при reload.
- B-04 Реализовать accessibility primitives. **P0.** AC: focus visible, labels, keyboard operation, semantic headings.

### EPIC C — Platform foundation

- C-01 Настроить repository conventions и CI. **P0.** AC: PR checks включают lint/typecheck/test/build.
- C-02 Настроить local/staging/production config. **P0.** AC: секреты разделены и отсутствуют в репозитории.
- C-03 Поднять DB и migration pipeline. **P0.** AC: пустая БД воспроизводимо создаётся миграциями.
- C-04 Реализовать auth/session для CMS. **P0.** AC: безопасный login/logout, session expiry, rate limit.
- C-05 Реализовать RBAC middleware/service. **P0.** AC: permission проверяется на backend; тесты 401/403.
- C-06 Настроить logging, error reporting, backup plan. **P0.** AC: ошибки видны, секреты/контакты не логируются, restore runbook существует.

### EPIC D — Catalog and search

- D-01 Реализовать Region/Category read API. **P0.** AC: только опубликованные справочники доступны публично.
- D-02 Реализовать Place list API. **P0.** AC: q/region/category/page/pageSize/sort валидируются; max pageSize enforced.
- D-03 Реализовать Place detail API. **P0.** AC: public serializer исключает internal fields и unpublished records.
- D-04 Реализовать поиск и URL state в UI. **P0.** AC: refresh/back/forward сохраняют query и filters.
- D-05 Реализовать place cards/detail responsive UI. **P0.** AC: пустые поля не порождают фиктивные значения; image fallback корректен.
- D-06 Реализовать SEO metadata/canonical/sitemap. **P0.** AC: только published canonical pages индексируются.

### EPIC E — Routes and audio

- E-01 Реализовать Route/RoutePoint data model. **P0.** AC: уникальный порядок точек и валидные координаты.
- E-02 Реализовать Route list/detail API. **P0.** AC: точки возвращаются по orderIndex; draft скрыты.
- E-03 Реализовать route list/detail UI. **P0.** AC: stop list usable без карты.
- E-04 Реализовать audio asset metadata and player. **P0 conditional.** AC: play/pause/seek, transcript fallback, no autoplay; только если контент и права готовы.
- E-05 Подключить map provider или external links. **P1 / decision gate.** AC: лицензия, лимиты и стоимость проверены; отказ карты не ломает маршрут.

### EPIC F — CMS and content workflow

- F-01 Реализовать CRUD place/category/region. **P0.** AC: обязательные поля и валидация.
- F-02 Реализовать CRUD route/route points. **P0.** AC: reorder атомарен, порядок уникален.
- F-03 Реализовать media library and rights metadata. **P0.** AC: allowlist MIME/size, права фиксируются, используемый asset нельзя удалить.
- F-04 Реализовать workflow draft/review/published/archived. **P0.** AC: запрещённые переходы и публикация без требований блокируются.
- F-05 Реализовать role management. **P0.** AC: только admin управляет ролями.
- F-06 Реализовать audit log. **P0.** AC: критические действия фиксируются без секретов.
- F-07 Реализовать moderation queue. **P0.** AC: обращения доступны moderator, статусы и обработчик фиксируются.

### EPIC G — Feedback

- G-01 Реализовать feedback form UI. **P0.** AC: тип/сообщение валидируются; контакт optional согласно policy.
- G-02 Реализовать POST feedback API + anti-spam. **P0.** AC: 201/400/429, rate limit, privacy-safe logs.
- G-03 Реализовать moderation actions. **P0.** AC: status transitions и permissions тестируются.

### EPIC H — Quality and release

- H-01 Unit/integration/contract test suite. **P0.** AC: ключевые domain rules и API contract covered.
- H-02 E2E critical paths. **P0.** AC: find place, open route, feedback, publish content.
- H-03 Responsive/browser QA. **P0.** AC: 320/375/768/1024/1440 widths и agreed browsers.
- H-04 Accessibility QA. **P0.** AC: keyboard and screen reader smoke; critical issues fixed.
- H-05 Security review. **P0.** AC: auth/RBAC, injection, upload, rate limit, headers checked.
- H-06 Performance/SEO review. **P0.** AC: agreed targets measured on staging/production-like.
- H-07 Backup restore rehearsal and runbook. **P0.** AC: restore test evidenced.
- H-08 Production release and handover. **P0.** AC: owner approval, rollback path, credentials handover, training.

## 3. Рекомендуемый порядок реализации

1. A-01..A-07 — закрыть решения, влияющие на архитектуру и законность запуска.
2. C-01..C-06 + B-03..B-04 — foundation.
3. D-01..D-06 — вертикальный сценарий «найти и открыть объект».
4. F-01/F-04 — контентный workflow для объектов.
5. E-01..E-03 — вертикальный сценарий маршрута.
6. G-01..G-03 — обратная связь и модерация.
7. E-04/E-05 — только после подтверждения контента/провайдера.
8. Остальные CMS, hardening, QA и release gates.

## 4. Вне MVP

Не создавать задачи реализации без отдельного change request: платежи, бронирование, коммерческие заявки, пользовательские аккаунты/личный кабинет, отзывы/рейтинги, GPS tracking, offline audio, AI guide, RTP, партнёрский кабинет, сложная маршрутизация, дополнительные языки.

## 5. Контроль прогресса

Рекомендуемые статусы: Backlog → Ready → In progress → Code review → QA → Accepted. Blocked — отдельная метка с причиной и owner. Epic закрывается только после демонстрации acceptance criteria и обновления документации.
