# PORTALS_DOMAIN_MODEL

**Версия:** 0.7  
**Дата:** 30.11.2026  
**Статус:** PROPOSED — предложено основателю, не принято как ADR  
**Назначение:** автономная проектная спецификация доменной модели порталов RusTuristo  
**Основание:** предоставленные в переписке редакции v0.5 и v0.6, результаты их логических аудитов и выявленные дефекты.  
**Ограничение происхождения:** сверка с полными файлами v0.4, v0.6 и текущим содержимым GitHub до создания этого файла не выполнена.

## §0. Назначение и статус

Модель описывает четыре портала: путешественника, компании/поставщика, предприятия/промышленной площадки и администрации RusTuristo. Определяет сущности, связи, полномочия, публикацию, модерацию, обработку данных, аудит, capabilities и сценарии проверки.

Документ не является разрешением на production.

Сохраняются восемь решений предыдущих редакций:
1. User — потенциально персональные данные.
2. Удаление, псевдонимизация, обезличивание и сохранение доказательств — разные операции.
3. PublicationGate не позволяет редакции подменять владельца/представителя объекта.
4. ObjectSource фиксирует происхождение и разрешённое использование.
5. Истечение, grace period и suspension — разные состояния.
6. DataSubjectRequest — самостоятельная сущность.
7. SecurityIncident — самостоятельный процесс.
8. Публичные реквизиты отделены от внутренних документов.

Ни одна находка не получает статус fixed только от добавления текста. Требуются проверка требований, сценарий, инварианты и независимое подтверждение.

## §1. Реестр исходных замечаний

Исходный реестр: 45 находок — 7 Blocker (BLK-01…BLK-07), 27 Major (MAJ-01…MAJ-27), 11 Minor (MIN-01…MIN-11).

### 1.1. Blocker
| ID | Направление | Статус v0.7 |
|---|---|---|
| BLK-01 | Субъект правовой обработки | addressed_in_v0.7; scenario_pending |
| BLK-02 | Каскад User/Person | addressed_in_v0.7; scenario_pending |
| BLK-03 | Независимая выдача ObjectRepresentationGrant | addressed_in_v0.7; scenario_pending |
| BLK-04 | RepresentationGrant и AuthorityVerification | addressed_in_v0.7; scenario_pending |
| BLK-05 | PlatformRoleAssignment | addressed_in_v0.7; scenario_pending |
| BLK-06 | Производное поле владельца | addressed_in_v0.7; scenario_pending |
| BLK-07 | Suspended ProcessingActivity | addressed_in_v0.7; scenario_pending |

### 1.2. Major
| ID | Направление | Статус |
|---|---|---|
| MAJ-01 | Проверка реквизитов | addressed_in_v0.7 |
| MAJ-02 | Identity при закрытии User | addressed_in_v0.7; scenario_pending |
| MAJ-03 | primary_identity | addressed_in_v0.7; scenario_pending |
| MAJ-04 | Identity после стирания Person | addressed_in_v0.7; scenario_pending |
| MAJ-05 | Доступ к Membership/контактам | addressed_in_v0.7 |
| MAJ-06 | Ответственный за объект | addressed_in_v0.7 |
| MAJ-07 | Единственный org_admin | addressed_in_v0.7; scenario_pending |
| MAJ-08 | publication_authority | addressed_in_v0.7 |
| MAJ-09 | Тип и issuer проверки | addressed_in_v0.7 |
| MAJ-10 | Споры управления объектом | addressed_in_v0.7; scenario_pending |
| MAJ-11 | Конфликт интересов | addressed_in_v0.7; scenario_pending |
| MAJ-12 | Запрет публикации | addressed_in_v0.7 |
| MAJ-13 | Отмена события | addressed_in_v0.7 |
| MAJ-14 | Редакционный объект и претензия | addressed_in_v0.7; scenario_pending |
| MAJ-15 | Конкурирующая модерация | addressed_in_v0.7; scenario_pending |
| MAJ-16 | Архивирование | addressed_in_v0.7 |
| MAJ-17 | Ссылка на договор | addressed_in_v0.7 |
| MAJ-18 | ConsentEvidence | addressed_in_v0.7 |
| MAJ-19 | Несовершеннолетние | addressed_in_v0.7 |
| MAJ-20 | actor_ref | addressed_in_v0.7 |
| MAJ-21 | identity_ref | addressed_in_v0.7 |
| MAJ-22 | RetentionPolicy | addressed_in_v0.7 |
| MAJ-23 | Резервные копии и удаление | addressed_in_v0.7 |
| MAJ-24 | DEMO → PROD | addressed_in_v0.7 |
| MAJ-25 | Проверка документов организации | addressed_in_v0.7; scenario_pending |
| MAJ-26 | Capability coverage | addressed_in_v0.7; scenario_pending |
| MAJ-27 | S10–S19 | scenario_pending |

### 1.3. Minor
| ID | Направление | Статус |
|---|---|---|
| MIN-01 | Причина отказа DSR | addressed_in_v0.7 |
| MIN-02 | assurance_level | addressed_in_v0.7 |
| MIN-03 | source_status | addressed_in_v0.7 |
| MIN-04 | Пересмотр ObjectManagementClaim | addressed_in_v0.7 |
| MIN-05 | Формат security_requirements | deferred |
| MIN-06 | legal_review_status | addressed_in_v0.7 |
| MIN-07 | responsible_role DSR | addressed_in_v0.7 |
| MIN-08 | owner_role SecurityIncident | addressed_in_v0.7 |
| MIN-09 | Статус отзыва Grant | addressed_in_v0.7 |
| MIN-10 | identity.link | addressed_in_v0.7 |
| MIN-11 | organization.create_demo | addressed_in_v0.7 |

addressed_in_v0.7 — текстовое решение, не подтверждение тестом.

## §2. Основные понятия и принципы

- User — системная учётная запись.
- Person — физическое лицо и потенциальный субъект ПДн.
- Identity — механизм аутентификации.
- Organization — организация.
- Membership — членство User/Person в организации.
- AuthorityVerification — проверка полномочий участника действовать от имени организации.
- RepresentationGrant — право одного Person представлять другого Person в ограниченном scope.
- ObjectRepresentationGrant — право Organization представлять конкретный CatalogObject.
- PlatformRoleAssignment — системная роль RusTuristo.

Ни одна сущность не заменяет другую.

Принципы: deny by default, least privilege, tenant isolation, separation of duties, повторная проверка полномочий при commit, аудит критических решений. Кэш не является источником истины.

## §3. DEMO и PRODUCTION

DEMO допускает синтетические User, Person, Organization, документы, роли, карточки и статические сценарии.

Запрещены реальные ПДн, аккаунты, документы, платежи, бронирования, реальные интеграции и фактическая проверка полномочий/безопасности.

PRODUCTION требует отдельного допуска, определения оператора, целей/оснований, состава данных, политик, согласий где применимо, локализации, трансграничных потоков, договоров с обработчиками, мер защиты, retention и ответственных.

DEMO-данные не переносятся автоматически в PROD. Создаётся чистая среда; миграции отдельно проверяются и утверждаются.

## §4. User, Person, Identity и представительство

### 4.1 User
Поля: user_id, status, created_at, closed_at, primary_identity_id nullable, closure_reason_code, environment.

### 4.2 Person
Поля: person_id, status, created_at, erasure_status, environment.

### 4.3 UserPersonLink
Поля: link_id, user_id, person_id, link_status, valid_from, valid_to, created_by, evidence_ref, environment.

### 4.4 Identity
Поля: identity_id, provider, issuer, tenant, environment, subject_ref, status, verified_at, last_authenticated_at, revoked_at, key_version.

Токены, секреты и исходные credential values не попадают в открытые журналы. identity_ref учитывает provider, issuer, tenant и environment.

### 4.5 Primary Identity
- Не более одной primary Identity на User.
- Она принадлежит User и имеет допустимый активный статус.
- Отзыв/компрометация снимает primary.
- Если пригодной Identity нет — значение null.
- Автоматическое назначение новой primary без проверки запрещено.
- Закрытие User отзывает его активные Identity, кроме доказательств, которые отдельно и законно подлежат ограниченному хранению.

### 4.6 RepresentationGrant Person → Person
Поля: representation_grant_id, grantor_person_id, representative_person_id, scope, request_type_scope, valid_from, valid_until, status, evidence_ref, decision_ref, decided_by, revoked_at, revocation_reason, environment.

Scope — закрытый перечень действий. Выдача, изменение и отзыв — отдельные решения.

### 4.7 UserClosureWorkflow
Самостоятельный workflow закрытия User. Состояния: requested → identity_review → closure_pending → closed; альтернативы: rejected_with_reason, suspended_pending_investigation.

Шаги: идентификация учётной записи; проверка Identity, Membership и незавершённых операций; отзыв сессий и credential bindings; отзыв Identity; закрытие UserPersonLink; пересмотр primary_identity; оценка законного хранения отдельных доказательств; закрытие User; outcome по системам.

Закрытие User не стирает автоматически Person.

### 4.8 PersonErasureWorkflow
Самостоятельный workflow стирания Person. Состояния: requested → scope_assessment → legal_hold_review → execution_pending → executing → verification → completed; альтернативы: partially_completed, rejected_with_reason, suspended_pending_legal_review.

Шаги: идентификация субъекта; поиск связанных User, Identity, Membership, RepresentationGrant; инвентаризация систем/копий; LegalHold assessment; определение допустимого scope; выполнение; проверка; повторное применение удалений после восстановления резервных копий.

### 4.9 Координация
UserClosureWorkflow и PersonErasureWorkflow независимы. Один инициирует оценку другого, но не подменяет его. Membership history не стирается без отдельного основания.

## §5. Organization, Membership и роли

### 5.1 Organization
Поля: organization_id, organization_type, legal_name, public_name, status, environment, created_at. Публичные данные отделены от внутренних документов.

### 5.2 Membership
Поля: membership_id, organization_id, user_id, person_id, membership_role, status, valid_from, valid_until, created_at, revoked_at. Не доказывает полномочия.

### 5.3 AuthorityVerification
Поля: authority_verification_id, organization_id, membership_id, verification_type, issuer, evidence_ref, assurance_level, status, valid_from, valid_until, reviewed_by, reviewed_at, revocation_reason.

Статусы: pending, verified, rejected, expired, revoked, suspended.

### 5.4 PlatformRoleAssignment
Поля: assignment_id, user_id, role, scope_type, scope_id, capabilities, valid_from, valid_until, status, granted_by, decision_ref, revoked_at.

Не является Membership или доказательством представительства. Break-glass доступ временный, обоснованный, ограниченный и подлежит независимому аудиту.

### 5.5 Последствия отзыва AuthorityVerification
Блокируются действия, требующие представительства; связанные Grant переводятся в review_required или suspended по правилам; эффективные права пересчитываются; организация уведомляется допустимым способом; незавершённые операции перепроверяются. Исторические решения не аннулируются автоматически.

## §6. Проверка реквизитов и право представлять объект

### 6.1 OrganizationRequisitesVerification
Поля: verification_id, organization_id, verification_type, issuer, evidence_ref, status, verified_at, valid_until, reviewed_by. Кэш статуса реквизитов не является источником истины.

### 6.2 ObjectRepresentationGrant
Поля: grant_id, organization_id, object_id, scope, evidence_ref, decision_ref, granted_by, valid_from, valid_until, status, revoked_at, revocation_reason.

Выдаётся независимым процессом после рассмотрения заявки. Claim не выдаёт Grant автоматически.

### 6.3 Scope
Закрытый перечень: view_management_workspace, edit_factual_fields, submit_for_publication, manage_event_information, submit_access_conditions, respond_to_moderation, manage_object_sources.

### 6.4 Несколько Grant
Объект может иметь несколько Grant от разных организаций с разными scope. Единственное owner_organization_id запрещено как источник истины. Эффективные права вычисляются отдельно для каждого действия.

## §7. CatalogObject, редакционное содержание и публикация

### 7.1 CatalogObject
Поля: object_id, object_type, public_title, public_status, location_ref, created_at, updated_at, environment.

### 7.2 ObjectSource
Поля: source_id, object_id, source_type, source_uri_or_reference, issuer, observed_at, checked_at, source_status, permitted_use, attribution, evidence_ref, retention_policy_ref.

Срок актуальности зависит от контекста и RetentionPolicy; универсальный срок 12 месяцев не применяется.

### 7.3 EditorialRecord
Поля: editorial_record_id, object_id, record_type, content_version, content_hash, editorial_owner_user_id, created_by, source_refs, rights_basis_ref, status, created_at, updated_at, supersedes_record_id.

Статусы: draft, in_review, approved, published, disputed, withdrawn, archived.

Редакционная запись не предоставляет право представлять объект. Претензия организатора создаёт отдельный ObjectManagementClaim; текущая публикация и источники сохраняются, спорные сведения маркируются, передача редакционной записи не автоматическая.

### 7.4 ObjectManagementClaim
Поля: claim_id, object_id, claimant_organization_id, claimant_user_id, claim_type, requested_scope, evidence_refs, status, submitted_at, assigned_reviewer, conflict_check_ref, decision_ref, appeal_ref.

Статусы: submitted, evidence_review, conflict_check, approved, rejected, withdrawn, appealed, closed.

Claim — заявка, не право доступа.

Решение фиксирует факты, источники, полномочия, конфликт интересов, scope, срок, мотивировку, reviewer и право апелляции.

### 7.5 Апелляция
Рассматривается независимым reviewer, не участвовавшим в исходном решении и не имеющим конфликта. Platform Admin не получает автоматического права разрешать любой спор. При отсутствии независимого reviewer решение приостанавливается и эскалируется назначенному независимому ответственному/основателю.

### 7.6 PublicationGate
Проверяет статус объекта, источники, права на содержание, полномочия инициатора, отсутствие блокирующих ограничений и наличие действующего решения модерации.

### 7.7 PublicationRestriction
Поля: restriction_id, object_id, restriction_type, scope, basis_ref, decision_ref, issued_by, valid_from, valid_until, status, lifted_by, lift_decision_ref.

Типы: legal, safety, compliance, rights_dispute, editorial_review. org_admin не может снять legal/safety/compliance restriction без специальной capability и основания.

### 7.8 ModerationDecision
Поля: decision_id, object_id, content_version, content_hash, decision_type, decision_status, decision_reason, reviewer_id, created_at, supersedes_decision_id.

### 7.9 Атомарность модерации
В одной транзакции проверяются версия и hash, полномочия reviewer, отсутствие конфликтующего действующего решения; записываются решение и статус. Требуются optimistic concurrency, идемпотентность, явный supersedes, отказ от устаревшей команды и AuditEvent. Для object/version/hash допускается не более одного действующего решения.

### 7.10 Архивирование
Отдельная операция object.archive с объектом, версией, причиной, инициатором, полномочием, датой, RetentionPolicy и возможностью восстановления. Архивирование не равно стиранию.

## §8. AccessConditionsAttestation

### 8.1 Сущность
Поля: attestation_id, object_id, organization_id, submitted_by, authority_verification_ref, object_representation_grant_ref, attestation_version, conditions_payload_ref, conditions_hash, evidence_refs, submitted_at, review_status, decision_ref, effective_from, effective_until, withdrawn_at, supersedes_attestation_id.

### 8.2 Содержание
Может включать запись, возрастные ограничения, сопровождение, экипировку, доступность, фото/видео, маршрут, безопасность, сезонность и контакт ответственного.

Заявление предприятия не является сертификацией RusTuristo и не гарантирует безопасность посещения.

### 8.3 Жизненный цикл
draft → submitted → under_review → approved → active; альтернативы: rejected, withdrawn, expired, suspended, superseded.

### 8.4 Решение
object.attestation.decide — отдельная capability. Решение фиксирует полномочия, полноту, существенность изменений, доказательства, результат, мотивировку, срок и reviewer. Существенное изменение требует новой версии и повторного решения. Новая версия не active автоматически.

### 8.5 Отзыв
object.attestation.withdraw прекращает использование версии как действующего заявления. Если иной действующей версии нет, карточка показывает отсутствие актуальных подтверждённых условий.

## §9. Эффективные права

Эффективное право вычисляется пересечением:
1. действующей Identity/сессии;
2. активного User;
3. допустимого UserPersonLink, если требуется Person;
4. Membership;
5. AuthorityVerification, если действие от имени организации;
6. ObjectRepresentationGrant и нужного scope;
7. PlatformRoleAssignment, если нужна системная роль;
8. PublicationGate;
9. отсутствия блокирующего PublicationRestriction;
10. объектного и tenant scope.

При невыполнении любого обязательного условия операция запрещена. Запрет имеет приоритет над разрешением. Более широкая роль не отменяет объектные ограничения.

| Действие | Требования |
|---|---|
| Внутренний просмотр | активная сессия + read capability |
| Редактирование фактов | Membership + AuthorityVerification + edit_factual_fields |
| Подача на публикацию | действующие полномочия + submit_for_publication |
| Публикация | publication capability + PublicationGate + moderation decision |
| Управление событиями | manage_event_information |
| Подача условий посещения | submit_access_conditions |
| Решение по Attestation | независимая object.attestation.decide |
| Управление источниками | manage_object_sources |
| Модерация | PlatformRoleAssignment + moderation capability + conflict check |
| Архивирование | object.archive + основание |
| Снятие ограничения | типоспецифичная capability + решение |

Проверка повторяется на commit/save/publish, а не только при открытии интерфейса.

## §10. Конфликт интересов

Проверяются текущее/историческое Membership, Grant, участие в заявке, финансовые и договорные отношения, личная заинтересованность, предыдущие решения и другие релевантные связи. Фиксированный период 24 месяца не универсален.

Reviewer обязан заявить конфликт и самоотвестись. Заявитель не может подтверждать собственные полномочия, выдавать себе Grant, утверждать собственную публикацию, снимать независимое ограничение или рассматривать собственную апелляцию.

## §11. Правовые основания и согласия

### 11.1 ProcessingPurpose
purpose_id, name, description, status, approved_at, owner_role.

### 11.2 LegalBasis
legal_basis_id, basis_type, subject_scope, processing_purpose_ref, contract_ref, statutory_reference, assessment_ref, valid_from, valid_until, status.

subject_scope описывает категории субъектов и согласуется с ProcessingActivity. contract_ref — структурированная ссылка. Consent не является основанием по умолчанию.

### 11.3 Consent
consent_id, person_id, purpose_id, scope, status, granted_at, revoked_at, consent_evidence_ref.

### 11.4 ConsentEvidence
evidence_id, consent_id, evidence_type, captured_at, policy_version, text_version, source_system, integrity_ref, retention_policy_ref.

### 11.5 ProcessingActivity
activity_id, purpose_ref, data_categories, subject_categories, legal_basis_ref, systems, processors, status, legal_review_status, responsible_role, review_due_at.

При отсутствии/сомнительности основания обработка приостанавливается или переводится в needs_legal_review; соответствующая операция запрещается.

### 11.6 ProcessingReevaluation
Запускается при изменении цели, состава данных, поставщика, трансграничного потока, основания, инциденте или retention.

## §12. DSR и LegalHold

### 12.1 DataSubjectRequest
dsr_id, subject_person_id, request_type, request_scope, submitted_by, representative_grant_ref, status, responsible_role, received_at, due_at, resolution, rejected_with_reason, evidence_refs.

### 12.2 Представительство DSR
| Тип | Scope |
|---|---|
| Доступ | dsr.access |
| Исправление | dsr.rectify |
| Отзыв согласия | dsr.consent_revoke |
| Ограничение | dsr.restrict |
| Удаление | dsr.erase |
| Прекращение обработки | dsr.stop_processing |

Проверяются личность представителя и субъекта, точный scope, срок, статус, отзыв и конфликт интересов. Представительство не распространяется автоматически на другие типы запросов.

При отзыве Grant новые действия представителя блокируются; DSR получает representative_authority_review; субъект уведомляется напрямую, если это возможно и допустимо; уже законно совершённые действия не отменяются автоматически.

### 12.3 LegalHold
legal_hold_id, subject_ref, data_scope_type, record_refs, data_category_refs, processing_activity_refs, legal_basis_ref, purpose, owner_role, created_at, review_due_at, expires_at, status, release_decision_ref.

Hold ссылается на конкретные записи, категории или однозначно определённый набор данных. Нельзя блокировать стирание всех данных субъекта, если удержание касается части.

### 12.4 Пересечение Hold и Erasure
Для каждого элемента: удалить, ограничить, сохранить по Hold, обезличить, псевдонимизировать или отложить до пересмотра. После release отложенные операции возобновляются.

## §13. AuditEvent и SecurityEventLog

### 13.1 AuditEvent
audit_event_id, actor_ref, action, target_type, target_ref, decision_ref, timestamp, environment, result, approved_field_set, integrity_ref.

Запрещены секреты, пароли, токены, полные документы и запрещённые значения.

### 13.2 Безопасное логирование
Единая redaction-before-logging применяется до application logs, exception handlers, tracing, telemetry, error reporting, очередей, API gateway, audit pipeline и SecurityEventLog.

Rejected event содержит код причины, тип операции, request id, безопасную ссылку и timestamp; исходное запрещённое значение не сохраняется.

### 13.3 SecurityEventLog
security_event_id, identity_ref, event_type, timestamp, risk_level, environment, integrity_ref, key_version.

### 13.4 Ротация ключей
Плановая и экстренная ротация различаются. Плановая: создать K2; новые refs писать с K2; обеспечить защищённый mapping или повторный расчёт из исходного идентификатора; проверить целостность; мигрировать; проверить полноту; отозвать K1 после подтверждения.

Старый HMAC(K1) нельзя преобразовать в HMAC(K2) без исходного идентификатора или защищённого mapping.

Экстренная: отозвать/ограничить ключ; остановить новые refs; определить затронутые записи; восстановить сопоставление контролируемо; отметить частичную миграцию; проверить целостность; зафиксировать остаточные риски.

Если исходный идентификатор и mapping утрачены, запись получает reference_unrecoverable; ложный успешный пересчёт запрещён.

## §14. Retention, резервные копии и удаление

### 14.1 RetentionPolicy
retention_policy_id, data_class, purpose, legal_basis_ref, retention_start_event, retention_period, review_interval, deletion_action, legal_hold_behavior, backup_behavior, owner_role, approved_at, version.

Универсальные сроки без основания не задаются.

### 14.2 Резервные копии
Имеют отдельную RetentionPolicy и ограниченный доступ. Восстановление не должно возвращать удалённые данные в рабочее состояние; применяется журнал удалений, Hold — только в своём scope, outcome фиксируется.

### 14.3 Erasure outcome
Для каждой системы фиксируются system_ref, data_scope, requested_action, actual_action, status, completed_at, exception_code, evidence_ref. Результаты: deleted, anonymized, pseudonymized, restricted, retained_under_legal_hold, failed, not_applicable.

## §15. Capability-контракты

### User/Identity
user.close.request, user.close.review, user.close.execute, user.close.complete, identity.link, identity.unlink, identity.revoke, identity.compromise.report.

### Представительство
representation.submit, representation.decide, representation.revoke, authority.submit, authority.decide, authority.revoke.

### Организация и объект
organization.create_demo, organization.requisites.submit, organization.requisites.verify, object.representation.claim, object.representation.decide, object.representation.revoke, object.management.submit, object.management.decide, object.management.appeal, object.management.appeal.decide.

### Контент и публикация
object.edit, object.source.manage, object.publish.submit, object.publish.decide, object.publication.restrict, object.publication.restriction.lift, object.archive, object.event.cancel, object.editorial.manage.

Используется единый namespace object.publication.*.

### Attestation
object.attestation.submit, object.attestation.decide, object.attestation.withdraw, object.attestation.suspend, object.attestation.reactivate.

### DSR/правовые основания
consent.grant, consent.revoke, data_subject_request.submit, data_subject_request.review, data_subject_request.process, data_subject_request.resolve, person.erasure.assess, person.erasure.execute, person.erasure.verify, user.closure.review, user.closure.execute, legal_hold.create, legal_hold.review, legal_hold.release, retention_policy.manage, processing_activity.suspend, processing_activity.resume.

### Безопасность
security.incident.create, security.incident.update, security.incident.close, security.key_rotation.initiate, security.key_rotation.review, security.key_rotation.complete.

Каждая capability имеет субъект, объект/scope, допустимые состояния, предусловия, постусловия, основание, аудит, идемпотентность при необходимости и правила отказа. Широкая erasure.workflow.manage не используется.

## §16. Роли и ответственность

Роли: TRAVELER, ORG_OWNER, ORG_ADMIN, CONTENT_EDITOR, SAFETY_CONTACT, ORG_ANALYST, RUSTURISTO_MODERATOR, RUSTURISTO_COMPLIANCE, RUSTURISTO_ADMIN.

Роль не даёт автоматически все capabilities. Доступ формируется role + scope + current grants + state constraints.

Для DSR, SecurityIncident, LegalHold, модерации и апелляций назначается responsible_role. Если ответственный не назначен, автоматическое продолжение критического процесса блокируется. Нельзя подразумевать, что роли уже заняты в проекте.

## §17. Инварианты

1. User ≠ Person.
2. Identity не подтверждает юридические полномочия.
3. Membership ≠ AuthorityVerification.
4. AuthorityVerification ≠ ObjectRepresentationGrant.
5. Claim ≠ Grant.
6. PlatformRoleAssignment не заменяет полномочия организации.
7. Primary Identity действующая.
8. Не более одной primary Identity на User.
9. Отзыв Identity не отзывает автоматически RepresentationGrant.
10. Компрометация Identity блокирует связанные сессии и операции.
11. Закрытие User и стирание Person — разные процессы.
12. Стирание Person учитывает все связанные User и системы.
13. LegalHold ограничен scope.
14. LegalHold не блокирует удаление несвязанных данных.
15. Истечение Grant не создаёт новый Grant.
16. Отзыв AuthorityVerification инициирует пересмотр зависимых Grant.
17. Объект может иметь несколько Grant.
18. Единственный owner_organization_id не является источником истины.
19. EditorialRecord не подтверждает представительство.
20. EditorialRecord имеет версию и историю.
21. Claim не предоставляет права до решения.
22. Апелляцию рассматривает независимый reviewer.
23. Reviewer заявляет конфликт интересов.
24. PublicationGate проверяется при публикации.
25. Полномочия перепроверяются на commit.
26. Restriction имеет тип, scope и основание.
27. Restriction снимается только специальной capability.
28. ModerationDecision относится к версии и hash.
29. На версию/hash не более одного действующего решения.
30. Конкурирующие решения обрабатываются транзакционно.
31. Attestation имеет самостоятельный lifecycle.
32. Новая существенная Attestation не становится active автоматически.
33. Отзыв Attestation прекращает её использование как действующей.
34. Условия посещения не являются сертификацией безопасности.
35. ObjectSource содержит permitted_use и attribution.
36. RetentionPolicy не назначает универсальные сроки без основания.
37. Запрещённые поля не попадают в журналы и диагностические каналы.
38. Старый HMAC не преобразуется без исходного идентификатора или mapping.
39. DEMO не переносится автоматически в PROD.
40. DSR представителя ограничен действующим scope и типом запроса.

## §18. Сценарии S10–S19

### S10 — Person стирается, User единственный org_admin
PersonErasureWorkflow независим; Membership пересматривается; Organization переходит в transition_pending, если теряет управление; новый admin назначается отдельно; отсутствие admin само по себе не блокирует законное стирание; сохраняются только данные с отдельным основанием.

### S11 — истекает один из нескольких ObjectRepresentationGrant
Истёкший Grant теряет силу; другие Grant не меняются; права пересчитываются по действиям; единственный владелец не выбирается произвольно; история сохраняется.

### S12 — компрометация Identity представителя
Сессии отзываются, Identity блокируется, операции останавливаются, создаётся SecurityIncident. RepresentationGrant и AuthorityVerification не отзываются автоматически; юридические полномочия проверяются отдельно.

### S13 — EditorialRecord и претензия организатора
Создаётся ObjectManagementClaim; редакционная версия и доказательства сохраняются; reviewer проходит conflict check; Grant не создаётся автоматически; апелляция независимая; контент не передаётся без прав.

### S14 — существенное изменение Attestation
Создаётся новая версия; старая сохраняет историю; новая проходит полномочия, evidence и object.attestation.decide; до решения не active; отзыв старой версии отражается в карточке.

### S15 — два reviewer одновременно фиксируют ModerationDecision
Транзакция/optimistic concurrency обеспечивает одно действующее решение; второй commit отклоняется; устаревшая версия не публикуется; повтор идемпотентен; supersedes явный.

### S16 — LegalHold пересекается с Erasure
Удерживаемые записи сохраняются только в scope; остальные допустимые данные удаляются; outcome фиксируется по наборам; Hold имеет основание и review date; после release удаление возобновляется.

### S17 — запрещённое поле в AuditEvent
Redaction до логирования; исходное значение не попадает в exception, tracing, queues, gateway или error reporting; создаётся безопасный rejection event.

### S18 — ротация HMAC
Новые refs с K2; старые сопоставляются через mapping или исходный идентификатор; integrity проверяется; частичная миграция маркируется; emergency revoke отдельно; утрата исходника не маскируется фиктивным пересчётом.

### S19 — представитель подаёт DSR
Проверяются RepresentationGrant, точный scope, срок, статус, отсутствие конфликта. Отзыв блокирует новые действия представителя; субъект уведомляется напрямую, если возможно и допустимо; запрос переходит на review полномочий.

## §19. Открытые вопросы и условия перехода

Открыты: типы организаций; доказательства полномочий; хранение документов; сроки RetentionPolicy; правовая классификация; назначение независимых reviewers; перечень систем Erasure; уведомление субъектов; ключевое управление; capability contracts; несовершеннолетние; безопасный доступ к документам; резервные копии; назначение владельцев процессов.

Переход к ER не разрешён автоматически. Требуются трассировка всех 45 исходных замечаний; проверка 40 инвариантов; прохождение S10–S19; кардинальности и связи; проверка правовых оснований; владельцы процессов; отдельное решение основателя.

Production требует отдельного архитектурного, правового, безопасностного и операционного допуска.

## §20. Результат desk-check v0.7 и новые замечания

Повторный логический desk-check (не программные тесты):
- полностью: S11, S12, S14 — 3/10;
- частично: S10, S13, S15, S16, S17, S18, S19 — 7/10;
- существенных противоречий в десяти сценариях в рамках desk-check не выявлено;
- программных тестов: 0.

Новые замечания:
- V07-01: матрица действий организации в transition_pending;
- V07-02: шкала достаточности доказательств ObjectManagementClaim;
- V07-03: конкретная транзакционная реализация ModerationDecision под выбранной БД;
- V07-04: сопоставление LegalHold scope с физическими хранилищами и резервными копиями;
- V07-05: техническая матрица каналов логирования и telemetry;
- V07-06: протокол integrity verification для key-rotation mapping;
- V07-07: исключения и безопасная процедура уведомления субъекта при представительском DSR.

Все V07 замечания остаются открытыми до документального уточнения и проверки.

## §21. Управление версиями

v0.7 — автономная проектная редакция на основе материалов переписки. Полный v0.4, полный v0.6 и репозиторные версии до создания этого файла не сверены. Документ не принят как ADR, не разрешает ER, production, реальные ПДн, интеграции, платежи или коммерческие операции.
