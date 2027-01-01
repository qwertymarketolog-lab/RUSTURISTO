# Независимый аудит архитектуры РУСТУРИСТО — задание аудитору

## Роль

Ты — независимый senior software architect / security reviewer. Проведи критический аудит проекта RUSTURISTO перед реализацией туристического маркетплейса. Не считай проект готовым только потому, что документация описывает целевую архитектуру. Проверяй фактический код, схему БД, API, CI, конфигурацию staging и тесты.

## Контекст

Репозиторий: https://github.com/qwertymarketolog-lab/RUSTURISTO

Основной существующий backend implementation: implementation/handoff-prisma-backend.
Документ CMS/ChatGPT: docs/CONTENT_MANAGEMENT_CHATGPT_INTEGRATION.md.
Целевая платформа и интеграции: docs/PLATFORM_INTEGRATIONS_AND_MARKETPLACE_SPEC.md.

Известная исходная точка на 2027-01-02:
- staging Neon PostgreSQL 17 мигрирован; workflow run 53207635106 attempt 2 успешен;
- существует базовый каталог places/regions/categories, роли/permissions и audit_logs;
- нет законченной CMS, партнёрского onboarding, event entity, полноценного бронирования, платежей, чатов и билетных интеграций;
- frontend demo использует mock arrays и демонстрационные операции;
- не считать staging production-ready.

## Ограничения аудита

- Только read-only аудит. Не изменять код, ветки, базы, Render, Neon, GitHub settings или secrets.
- Не запускать destructive команды, миграции на staging/production, реальные брони, реальные платежи и внешние API mutations.
- Не запрашивать и не выводить секреты. Если секрет встретился, зафиксировать только факт/место и немедленно скрыть значение.
- Не предполагать, что внешний поставщик даёт API/booking capability: проверять официальные документы и доступный договорный сценарий отдельно.
- Любой вывод помечать verified, partially verified, not verified или blocked.
- Разделять подтверждённые дефекты, риски, предложения и продуктовые решения владельца.

## Обязательные направления проверки

### A. Архитектура и границы домена
- Совместимость текущего backend с marketplace multi-tenant моделью.
- Границы каталог/партнёр/поиск/заказ/бронирование/платёж/чат/поддержка/отзывы.
- Source of truth для контента, availability, цены, заказов и provider status.
- Версионирование API и адаптеров; отказоустойчивость при недоступности поставщика.
- Уместность модульного монолита на текущем масштабе против преждевременных микросервисов.

### B. База данных и миграции
- Сверить Prisma schema, SQL migrations, PostgreSQL introspection и реальные таблицы.
- Проверить связи, FK, unique constraints, CHECK constraints, индексы, cascade behavior и soft delete.
- Предложить нормализованные модели User/Organization/OrganizationMember/PartnerApplication, AccommodationProfile/UnitType/RatePlan, Event/TicketOffer, Provider/ExternalEntityMapping/SyncRun/WebhookEvent, Order/OrderItem/Booking/StatusHistory, Payment/Refund/Payout, Conversation/Message/SupportTicket/Dispute/Review.
- Проверить tenant isolation на уровне запросов и, если уместно, PostgreSQL RLS.
- Проверить конкурентное резервирование, идемпотентность и уникальность provider references.
- Оценить миграции, rollback/forward-fix, seed и совместимость существующих данных.

### C. API и бизнес-процессы
- OpenAPI completeness, validation, pagination, error envelopes, authz и rate limits.
- Различить request/booking confirmed/ticket issued/payment captured/refund completed.
- Идемпотентность create/pay/cancel и корректные state transitions.
- Webhook signature validation, replay protection, deduplication, outbox/inbox и reconciliation.
- Не допускать фиктивной «мгновенной брони» при referral или неподтверждённой заявке.

### D. Безопасность и приватность
- Authentication/session management, MFA for admins, password hashing, CSRF, CORS, cookie flags.
- RBAC и проверка tenant scope на каждом endpoint.
- IDOR, mass assignment, SQL injection, SSRF, XSS, upload malware, rate limiting.
- Secrets management, logging redaction, audit trail, encryption, backups.
- Персональные данные, согласия, минимизация, сроки хранения и процедуры удаления/экспорта.
- Проверить безопасность ChatGPT/MCP: OAuth scopes, least privilege, confirmation gates, tenant binding; прямого DB access не должно быть.

### E. Партнёрский маркетплейс и коммуникации
- Self-service partner registration, verification, legal acceptance, employee roles.
- Draft/moderation/publish lifecycle и запрет самопубликации непроверенным партнёром.
- Tenant isolation для объектов, заказов, чатов, вложений и аналитики.
- Chat tourist↔partner, tourist↔support; moderation, abuse reporting, SLA and escalation.
- Support tickets, disputes, review verification and response policy.

### F. Внешние интеграции
Для каждого провайдера проверить официально подтверждённые возможности, договорные предпосылки, sandbox, auth, rate limits, webhooks, certification, cancellation/refund:
- TravelLine (property content/search/reservation/PMS/reviews);
- авиа API/агентства/GDS/NDC;
- ЖД поставщики/официальные агентские платформы;
- автобусные поставщики;
- Sputnik8 и поставщики активностей;
- Kassir и билетные операторы;
- Яндекс Карты/2ГИС;
- ЮKassa/платёжный провайдер и marketplace payouts;
- email/SMS/push/Telegram;
- object storage/CDN.

Не засчитывать партнёрскую ссылку, маркетинговую страницу или виджет как полноценный API booking. Для каждого адаптера указать фактический уровень: link, widget, read-only API, booking API, cancellation/refund API.

### G. Frontend, UX и доступность
- Публичный каталог, поиск, карточка, карта, checkout/referral, кабинеты туриста/партнёра, админка.
- Responsive, accessibility, SEO, loading/empty/error states, ясные статусы.
- Проверить отсутствие mock данных/фиктивных метрик в production builds.
- Не показывать цены/наличие без времени последней проверки и источника.

### H. Эксплуатация
- CI, typecheck, build, unit/integration/e2e, schema parity.
- Observability, structured logs, metrics, alerting, health/readiness.
- Backup/restore rehearsal, RPO/RTO, incident response, provider outage playbooks.
- Load/performance, cache invalidation, queues and retry policy.

## Обязательные результаты

1. Executive summary: можно ли начинать реализацию, что блокирует.
2. Архитектурная диаграмма текущего состояния и целевого состояния.
3. Матрица требований: требование → фактическая реализация → доказательство (путь/строка/тест) → статус → риск.
4. Таблица findings с severity Critical/High/Medium/Low, impact, likelihood, evidence, remediation.
5. Data model review и список предлагаемых миграций в правильном порядке.
6. API/security review, включая endpoint-by-endpoint authz/tenant matrix.
7. Provider capability matrix с официальными ссылками и неизвестными/недоказанными возможностями.
8. Booking/payment state machine и анализ race conditions/overbooking.
9. План MVP на короткие вертикальные срезы с критериями приёмки.
10. Независимые команды тестирования и результаты с exit codes; отдельно отметить проверки, которые нельзя безопасно выполнить.
11. Release gates: что должно быть true до staging pilot и что — до production.
12. Остаточные риски и список решений, требующих владельца.

## Формат выводов

Для каждого finding:
- ID, severity, title;
- статус доказательства;
- affected files/endpoints/tables;
- reproducible evidence;
- exploit/business scenario;
- recommended fix;
- regression test;
- release gate (если применимо).

Не предлагай объединять PR, менять production, выполнять live mutations или хранить секреты в чате. Не объявляй систему безопасной без доказательств.

## Критерий завершения

Аудит завершён только если независимый проверяющий может проследить каждый существенный вывод до кода, SQL, конфигурации, теста или официальной документации поставщика; неизвестное явно помечено как неизвестное. В конце выдай приоритетный backlog: P0 блокеры, P1 до пилота, P2 до расширения, P3 улучшения.
