# PORTALS_DOMAIN_MODEL

**Версия:** 0.7  
**Дата:** 30.11.2026  
**Статус:** PROPOSED — предложено основателю, не принято как ADR  
**Назначение:** автономная проектная спецификация доменной модели порталов RusTuristo  
**Основание:** предоставленные в переписке редакции v0.5 и v0.6, результаты их логических аудитов и выявленные дефекты.  
**Ограничение происхождения:** сверка с полными файлами v0.4, v0.6 и текущим содержимым GitHub не выполнена.

---

## §0. Назначение и статус документа

Документ описывает доменную модель четырёх порталов RusTuristo:

1. Портал путешественника.
2. Портал компании или поставщика туристических услуг.
3. Портал предприятия или промышленной площадки.
4. Административный портал RusTuristo.

Модель определяет:

- основные доменные сущности и связи;
- разграничение идентичности, членства, представительства и полномочий;
- процессы управления объектами каталога;
- публикацию и модерацию;
- подтверждение условий посещения;
- обработку персональных данных и запросов субъектов;
- аудит, безопасность и хранение доказательств;
- capability-модель доступа;
- жизненные циклы ключевых сущностей;
- обязательные сценарии проверки.

Документ не является разрешением на реализацию production-функций.

### 0.1. Статус исправлений

В v0.7 внесены текстовые изменения по выявленным дефектам v0.6.

Ни одна находка не получает статус `fixed` только на основании внесения текста. Для этого необходимы:

1. проверка полноты требований;
2. прогон соответствующего сценария;
3. проверка связанных инвариантов;
4. независимое подтверждение результата.

До этого применяются статусы `addressed_in_v0.7`, `scenario_pending`, `partially_addressed`, `open` или `deferred`.

### 0.2. Сохранённые архитектурные решения

Сохраняются следующие решения предыдущих редакций:

1. User и Person — разные сущности.
2. Удаление, псевдонимизация, обезличивание и сохранение доказательств — разные операции.
3. PublicationGate не позволяет редакции подменять владельца или уполномоченного представителя объекта.
4. ObjectSource содержит сведения о происхождении и разрешённом использовании данных.
5. Истечение срока, grace period и suspension — разные состояния.
6. DataSubjectRequest является самостоятельной сущностью.
7. SecurityIncident является самостоятельным процессом.
8. Публичные реквизиты организации отделены от внутренних документов.

---

## §1. Реестр исходных замечаний

Исходный реестр содержит 45 находок:

- 7 Blocker: BLK-01…BLK-07;
- 27 Major: MAJ-01…MAJ-27;
- 11 Minor: MIN-01…MIN-11.

Идентификаторы сохраняются для трассировки. Их нельзя переиспользовать для новых дефектов.

### 1.1. Статусы исходных находок в v0.7

**Blocker**

| ID | Направление | Статус v0.7 |
| --- | --- | --- |
| BLK-01 | Субъект правовой обработки | addressed_in_v0.7; scenario_pending |
| BLK-02 | Каскад удаления User/Person | addressed_in_v0.7; scenario_pending |
| BLK-03 | Выдача ObjectRepresentationGrant | addressed_in_v0.7; scenario_pending |
| BLK-04 | RepresentationGrant и AuthorityVerification | addressed_in_v0.7; scenario_pending |
| BLK-05 | PlatformRoleAssignment | addressed_in_v0.7; scenario_pending |
| BLK-06 | Производное поле владельца объекта | addressed_in_v0.7; scenario_pending |
| BLK-07 | Приостановка ProcessingActivity | addressed_in_v0.7; scenario_pending |

**Major**

| ID | Направление | Статус v0.7 |
| --- | --- | --- |
| MAJ-01 | Проверка реквизитов организации | addressed_in_v0.7 |
| MAJ-02 | Identity при закрытии User | addressed_in_v0.7; scenario_pending |
| MAJ-03 | primary_identity | addressed_in_v0.7; scenario_pending |
| MAJ-04 | Identity после стирания Person | addressed_in_v0.7; scenario_pending |
| MAJ-05 | Доступ к Membership и контактам | addressed_in_v0.7 |
| MAJ-06 | Ответственный за объект | addressed_in_v0.7 |
| MAJ-07 | Удаление единственного org_admin | addressed_in_v0.7; scenario_pending |
| MAJ-08 | publication_authority | addressed_in_v0.7 |
| MAJ-09 | Тип и issuer проверки | addressed_in_v0.7 |
| MAJ-10 | Споры по управлению объектом | addressed_in_v0.7; scenario_pending |
| MAJ-11 | Конфликт интересов | addressed_in_v0.7; scenario_pending |
| MAJ-12 | Запрет публикации | addressed_in_v0.7 |
| MAJ-13 | Отмена события | addressed_in_v0.7 |
| MAJ-14 | Редакционный объект и претензия организатора | addressed_in_v0.7; scenario_pending |
| MAJ-15 | Конкурирующие решения модерации | addressed_in_v0.7; scenario_pending |
| MAJ-16 | Архивирование | addressed_in_v0.7 |
| MAJ-17 | Структурированная ссылка на договор | addressed_in_v0.7 |
| MAJ-18 | ConsentEvidence и хранение | addressed_in_v0.7 |
| MAJ-19 | Несовершеннолетние | addressed_in_v0.7 |
| MAJ-20 | actor_ref в AuditEvent | addressed_in_v0.7 |
| MAJ-21 | identity_ref в SecurityEventLog | addressed_in_v0.7 |
| MAJ-22 | RetentionPolicy | addressed_in_v0.7 |
| MAJ-23 | Резервные копии и удаление | addressed_in_v0.7 |
| MAJ-24 | DEMO → PROD | addressed_in_v0.7 |
| MAJ-25 | Проверка документов организации | addressed_in_v0.7; scenario_pending |
| MAJ-26 | Полнота capability-контрактов | addressed_in_v0.7; scenario_pending |
| MAJ-27 | Сценарии S10–S19 | scenario_pending |

**Minor**

| ID | Направление | Статус v0.7 |
| --- | --- | --- |
| MIN-01 | Причина отказа DSR | addressed_in_v0.7 |
| MIN-02 | assurance_level | addressed_in_v0.7 |
| MIN-03 | source_status | addressed_in_v0.7 |
| MIN-04 | Пересмотр ObjectManagementClaim | addressed_in_v0.7 |
| MIN-05 | Формат security_requirements | deferred |
| MIN-06 | legal_review_status | addressed_in_v0.7 |
| MIN-07 | responsible_role для DSR | addressed_in_v0.7 |
| MIN-08 | owner_role для SecurityIncident | addressed_in_v0.7 |
| MIN-09 | Статус отзыва RepresentationGrant | addressed_in_v0.7 |
| MIN-10 | identity.link | addressed_in_v0.7 |
| MIN-11 | organization.create_demo | addressed_in_v0.7 |

`addressed_in_v0.7` означает наличие текстового решения, но не подтверждённую работоспособность.

---

## §2. Базовые понятия и принципы

### 2.1. Разделение сущностей

- `User` — учётная запись в системе.
- `Person` — физическое лицо, субъект отношений и потенциальный субъект персональных данных.
- `Identity` — внешний или внутренний механизм аутентификации.
- `Organization` — юридическое лицо или иная организация.
- `Membership` — связь пользователя с организацией.
- `AuthorityVerification` — подтверждение полномочий участника действовать от имени организации.
- `RepresentationGrant` — юридически и организационно обоснованное право одного лица представлять другое лицо в ограниченном объёме.
- `ObjectRepresentationGrant` — право организации представлять конкретный объект каталога.
- `PlatformRoleAssignment` — назначение системной роли в RusTuristo.

Ни одна из этих сущностей не заменяет другую.

### 2.2. Принципы доступа

1. Deny by default.
2. Least privilege.
3. Проверка полномочий непосредственно в момент выполнения операции.
4. Разделение обязанностей.
5. Изоляция организаций.
6. Запрет автоматического повышения полномочий.
7. Полная трассировка критических решений.
8. Отсутствие доверия к данным, введённым пользователем, без проверки соответствующего источника.

### 2.3. Источник истины

Кэшированные и производные поля не являются источником полномочий.

Если сведения могут быть вычислены из независимых сущностей, их нельзя использовать как самостоятельное доказательство права доступа.

---

## §3. Границы DEMO и PRODUCTION

### 3.1. DEMO

В демонстрационном режиме разрешены:

- синтетические пользователи;
- синтетические организации;
- тестовые карточки объектов;
- фиктивные документы;
- демонстрационные назначения ролей;
- статические сценарии проверки;
- имитация интерфейсов входа и управления.

Запрещены:

- сбор реальных персональных данных;
- реальные аккаунты и авторизация;
- реальные документы организаций;
- реальные платёжные операции;
- бронирования и заключение договоров;
- реальные интеграции с ЕСИА, банками и внешними поставщиками;
- фактическое подтверждение полномочий или безопасности объектов.

### 3.2. PRODUCTION

Переход к production требует отдельного решения основателя, правовой и технической готовности.

Перед запуском должны быть определены:

- оператор персональных данных;
- цели и основания обработки;
- состав и категории данных;
- политика обработки;
- необходимые согласия;
- порядок реализации прав субъектов;
- локализация и трансграничная передача;
- договоры с обработчиками;
- меры защиты;
- сроки хранения и удаления;
- ответственные роли;
- порядок реагирования на инциденты.

### 3.3. Перенос данных

DEMO-данные не переносятся в PRODUCTION автоматически.

Перед переходом выполняется отдельная процедура:

1. остановка DEMO-записи;
2. инвентаризация данных;
3. проверка отсутствия реальных ПДн;
4. архивирование или удаление DEMO-среды;
5. создание чистой PRODUCTION-среды;
6. отдельное утверждение допустимых справочников и миграций.

---

## §4. User, Person, Identity и представительство

### 4.1. User

Минимальные атрибуты:

- `user_id`;
- `status`;
- `created_at`;
- `closed_at`;
- `primary_identity_id` — nullable;
- `closure_reason_code`;
- `environment`.

User не является доказательством личности.

### 4.2. Person

Минимальные атрибуты:

- `person_id`;
- `status`;
- `created_at`;
- `erasure_status`;
- `environment`.

Person не должен автоматически создаваться для каждой технической учётной записи.

### 4.3. UserPersonLink

Связывает User и Person.

Поля:

- `link_id`;
- `user_id`;
- `person_id`;
- `link_status`;
- `valid_from`;
- `valid_to`;
- `created_by`;
- `evidence_ref`;
- `environment`.

Связь может быть отозвана или закрыта без автоматического удаления Person.

### 4.4. Identity

Поля:

- `identity_id`;
- `provider`;
- `issuer`;
- `tenant`;
- `environment`;
- `subject_ref`;
- `status`;
- `verified_at`;
- `last_authenticated_at`;
- `revoked_at`;
- `key_version`.

Секреты аутентификации, токены и исходные credential values не записываются в открытые журналы.

`identity_ref` должен быть устойчивым к неоднозначности между провайдерами, issuer, tenant и средами.

### 4.5. primary_identity

Инварианты:

- User может иметь не более одной primary Identity.
- Primary Identity должна принадлежать этому User и иметь допустимый активный статус.
- Отзыв или компрометация primary Identity приводит к её исключению из primary.
- При отсутствии другой пригодной Identity поле становится `null`.
- Автоматически назначать новую primary Identity без проверки нельзя.
- Закрытие User отзывает все его активные Identity, если иное хранение доказательств не требуется по отдельному законному основанию.

### 4.6. RepresentationGrant

Представительство Person → Person.

Поля:

- `representation_grant_id`;
- `grantor_person_id`;
- `representative_person_id`;
- `scope`;
- `request_type_scope`;
- `valid_from`;
- `valid_until`;
- `status`;
- `evidence_ref`;
- `decision_ref`;
- `decided_by`;
- `revoked_at`;
- `revocation_reason`;
- `environment`.

`scope` — закрытый перечень разрешённых действий, а не свободный текст.

Выдача, изменение и отзыв фиксируются отдельными решениями.

### 4.7. UserClosureWorkflow

Самостоятельный процесс закрытия User.

Состояния:

`requested → identity_review → closure_pending → closed`

Дополнительные исходы:

`rejected_with_reason`, `suspended_pending_investigation`.

Процесс включает:

1. идентификацию закрываемой учётной записи;
2. проверку связанных Identity;
3. проверку Membership и незавершённых операций;
4. отзыв сессий и credential bindings;
5. отзыв Identity;
6. закрытие UserPersonLink;
7. пересмотр primary_identity;
8. проверку законных оснований для ограниченного сохранения отдельных доказательств;
9. закрытие User;
10. фиксацию результата по каждой системе.

Закрытие User не означает автоматического стирания Person.

### 4.8. PersonErasureWorkflow

Самостоятельный процесс стирания данных Person.

Состояния:

`requested → scope_assessment → legal_hold_review → execution_pending → executing → verification → completed`

Альтернативные состояния:

`partially_completed`, `rejected_with_reason`, `suspended_pending_legal_review`.

Процесс включает:

- установление субъекта;
- определение всех связанных User;
- определение связанных Identity;
- определение Membership и RepresentationGrant;
- инвентаризацию систем и копий;
- оценку LegalHold;
- определение допустимого объёма стирания;
- выполнение по системам;
- проверку результата;
- повторное применение удалений после восстановления резервных копий.

### 4.9. Координация двух workflow

`UserClosureWorkflow` и `PersonErasureWorkflow` независимы.

Один может инициировать проверку другого, но не подменяет его.

Стирание Person не должно автоматически стирать всю историю Membership, если существует отдельное законное основание её ограниченного хранения.

Закрытие User не должно автоматически означать стирание всех сведений о Person.

---

## §5. Organization, Membership и системные роли

### 5.1. Organization

Поля:

- `organization_id`;
- `organization_type`;
- `legal_name`;
- `public_name`;
- `status`;
- `environment`;
- `created_at`.

Внутренние документы и непубличные реквизиты хранятся отдельно от публичного профиля.

### 5.2. Membership

Поля:

- `membership_id`;
- `organization_id`;
- `user_id`;
- `person_id`;
- `membership_role`;
- `status`;
- `valid_from`;
- `valid_until`;
- `created_at`;
- `revoked_at`.

Membership не подтверждает полномочия представлять организацию.

Доступ к составу сотрудников и контактам ограничивается отдельными capabilities.

### 5.3. AuthorityVerification

Подтверждение полномочий участника действовать от имени Organization.

Поля:

- `authority_verification_id`;
- `organization_id`;
- `membership_id`;
- `verification_type`;
- `issuer`;
- `evidence_ref`;
- `assurance_level`;
- `status`;
- `valid_from`;
- `valid_until`;
- `reviewed_by`;
- `reviewed_at`;
- `revocation_reason`.

Статусы:

`pending`, `verified`, `rejected`, `expired`, `revoked`, `suspended`.

### 5.4. PlatformRoleAssignment

Системная роль RusTuristo.

Поля:

- `assignment_id`;
- `user_id`;
- `role`;
- `scope_type`;
- `scope_id`;
- `capabilities`;
- `valid_from`;
- `valid_until`;
- `status`;
- `granted_by`;
- `decision_ref`;
- `revoked_at`.

PlatformRoleAssignment не является Membership и не подтверждает полномочия от имени организации.

Break-glass доступ:

- выдаётся временно;
- требует отдельного основания;
- ограничивается конкретной задачей;
- журналируется;
- подлежит последующей независимой проверке.

### 5.5. Последствия потери AuthorityVerification

При истечении, отзыве или приостановке AuthorityVerification:

1. блокируются действия, требующие представительства организации;
2. связанные действующие ObjectRepresentationGrant переводятся в `review_required` либо `suspended`, если правовое основание требует немедленной блокировки;
3. система пересчитывает эффективные права;
4. организация получает уведомление по допустимому каналу;
5. незавершённые операции проходят повторную проверку полномочий;
6. восстановление доступа требует нового действующего подтверждения.

Нельзя автоматически считать все исторические решения недействительными: каждое оценивается в соответствии с основанием и периодом действия полномочий.

---

## §6. Реквизиты и право представлять объекты

### 6.1. OrganizationRequisitesVerification

Поля:

- `verification_id`;
- `organization_id`;
- `verification_type`;
- `issuer`;
- `evidence_ref`;
- `status`;
- `verified_at`;
- `valid_until`;
- `reviewed_by`.

Проверка реквизитов не равна проверке полномочий сотрудника.

Производное поле `requisites_verification_status` допускается только как кэш с указанием источника и времени расчёта. Оно не является источником истины.

### 6.2. ObjectRepresentationGrant

Право Organization представлять конкретный CatalogObject.

Поля:

- `grant_id`;
- `organization_id`;
- `object_id`;
- `scope`;
- `evidence_ref`;
- `decision_ref`;
- `granted_by`;
- `valid_from`;
- `valid_until`;
- `status`;
- `revoked_at`;
- `revocation_reason`.

Grant выдаётся только отдельным уполномоченным процессом после проверки заявки и доказательств.

`ObjectManagementClaim` не выдаёт Grant автоматически.

### 6.3. Допустимые scope

Закрытый перечень:

- `view_management_workspace`;
- `edit_factual_fields`;
- `submit_for_publication`;
- `manage_event_information`;
- `submit_access_conditions`;
- `respond_to_moderation`;
- `manage_object_sources`.

Scope не подразумевает право на другие действия.

Публикация, подтверждение условий посещения и редакционное управление не выводятся из одного общего признака «владелец объекта».

### 6.4. Несколько Grant

Один объект может иметь несколько действующих Grant от разных организаций с разными scope.

Запрещено хранить единственное поле `owner_organization_id` как источник истины.

Если кэш необходим, он должен содержать множество вычисленных отношений и не использоваться для авторизации.

Эффективные права рассчитываются по каждому действию отдельно.

---

## §7. CatalogObject, редакционная запись и публикация

### 7.1. CatalogObject

Поля:

- `object_id`;
- `object_type`;
- `public_title`;
- `public_status`;
- `location_ref`;
- `created_at`;
- `updated_at`;
- `environment`.

Каталожный объект не обязательно имеет единственного владельца или представителя.

### 7.2. ObjectSource

Поля:

- `source_id`;
- `object_id`;
- `source_type`;
- `source_uri_or_reference`;
- `issuer`;
- `observed_at`;
- `checked_at`;
- `source_status`;
- `permitted_use`;
- `attribution`;
- `evidence_ref`;
- `retention_policy_ref`.

Срок актуальности источника определяется контекстной RetentionPolicy и природой сведений. Универсальный срок истечения в 12 месяцев не устанавливается.

### 7.3. EditorialRecord

Самостоятельная сущность редакционного содержания.

Поля:

- `editorial_record_id`;
- `object_id`;
- `record_type`;
- `content_version`;
- `content_hash`;
- `editorial_owner_user_id`;
- `created_by`;
- `source_refs`;
- `rights_basis_ref`;
- `status`;
- `created_at`;
- `updated_at`;
- `supersedes_record_id`.

Статусы:

`draft`, `in_review`, `approved`, `published`, `disputed`, `withdrawn`, `archived`.

EditorialRecord не даёт редакции права заявлять о собственности или представлять объект.

При появлении претензии организатора или владельца:

1. создаётся ObjectManagementClaim;
2. фиксируется спорный объём;
3. сохраняется действующая опубликованная версия;
4. спорные факты маркируются;
5. права и источники проверяются отдельно;
6. редакционная запись не передаётся заявителю автоматически;
7. решение принимается независимой процедурой.

### 7.4. ObjectManagementClaim

Самостоятельная заявка на управление объектом.

Поля:

- `claim_id`;
- `object_id`;
- `claimant_organization_id`;
- `claimant_user_id`;
- `claim_type`;
- `requested_scope`;
- `evidence_refs`;
- `status`;
- `submitted_at`;
- `assigned_reviewer`;
- `conflict_check_ref`;
- `decision_ref`;
- `appeal_ref`.

Статусы:

`submitted`, `evidence_review`, `conflict_check`, `approved`, `rejected`, `withdrawn`, `appealed`, `closed`.

Claim — это требование на рассмотрение, а не право доступа.

### 7.5. Решение по Claim

Решение содержит:

- проверяемые факты;
- использованные источники;
- установленные полномочия;
- конфликт интересов;
- scope принятого решения;
- срок действия;
- мотивировку;
- лицо, принявшее решение;
- возможность и срок апелляции.

### 7.6. Апелляция

Апелляция рассматривается лицом или группой, не участвовавшими в первоначальном решении и не имеющими конфликта интересов.

Первичный reviewer не может единолично рассматривать собственное решение.

Platform Admin не получает автоматического права разрешать любой спор.

Если независимого reviewer нет, решение приостанавливается, а вопрос передаётся основателю или назначенному независимому ответственному. До решения сохраняется безопасное ограниченное состояние.

### 7.7. PublicationGate

Публикация разрешается только при выполнении всех применимых условий:

- допустимый статус объекта;
- достаточные источники;
- права использования содержания;
- действующие полномочия автора действия;
- отсутствие блокирующего ограничения;
- действующее решение модерации;
- соответствие требованиям безопасности и правовой классификации.

### 7.8. PublicationRestriction

Поля:

- `restriction_id`;
- `object_id`;
- `restriction_type`;
- `scope`;
- `basis_ref`;
- `decision_ref`;
- `issued_by`;
- `valid_from`;
- `valid_until`;
- `status`;
- `lifted_by`;
- `lift_decision_ref`.

Типы ограничений включают:

- `legal`;
- `safety`;
- `compliance`;
- `rights_dispute`;
- `editorial_review`.

Снять ограничение может только субъект с соответствующей capability и независимым основанием.

`org_admin` не может самостоятельно снять legal, safety или compliance restriction, если решение о снятии не входит в его подтверждённые полномочия.

### 7.9. ModerationDecision

Поля:

- `decision_id`;
- `object_id`;
- `content_version`;
- `content_hash`;
- `decision_type`;
- `decision_status`;
- `decision_reason`;
- `reviewer_id`;
- `created_at`;
- `supersedes_decision_id`.

Для одной версии и одного content hash допускается не более одного действующего решения модерации.

### 7.10. Атомарность модерации

Фиксация решения должна выполняться транзакционно.

Требования:

1. Проверка текущей версии объекта.
2. Проверка content hash.
3. Проверка полномочий reviewer.
4. Проверка отсутствия действующего конфликтующего решения.
5. Запись решения и изменение статуса в одной транзакции.
6. Optimistic concurrency control.
7. Идемпотентность повторного запроса.
8. Явная связь `supersedes_decision_id` при замене решения.
9. Отклонение устаревшей команды.
10. Запись AuditEvent.

При конфликте система не выбирает победителя по времени поступления без проверки актуальности версии и полномочий.

### 7.11. Архивирование

Архивирование — отдельная операция `object.archive`.

Поля решения:

- объект;
- версия;
- причина;
- инициатор;
- полномочие;
- дата;
- применённая RetentionPolicy;
- возможность восстановления.

Архивирование не означает стирание данных и не отменяет правовые обязанности по хранению.

---

## §8. AccessConditionsAttestation и полномочия на посещение

### 8.1. AccessConditionsAttestation

Самостоятельная сущность, содержащая заявление организации или предприятия об условиях посещения объекта.

Поля:

- `attestation_id`;
- `object_id`;
- `organization_id`;
- `submitted_by`;
- `authority_verification_ref`;
- `object_representation_grant_ref`;
- `attestation_version`;
- `conditions_payload_ref`;
- `conditions_hash`;
- `evidence_refs`;
- `submitted_at`;
- `review_status`;
- `decision_ref`;
- `effective_from`;
- `effective_until`;
- `withdrawn_at`;
- `supersedes_attestation_id`.

### 8.2. Содержание заявления

Может включать:

- необходимость предварительной записи;
- возрастные ограничения;
- требования к сопровождению;
- ограничения по экипировке;
- доступность для маломобильных посетителей;
- правила фото- и видеосъёмки;
- ограничения по маршруту;
- требования безопасности;
- сезонные условия;
- контакт ответственного лица.

Заявление организации не является сертификацией RusTuristo и не гарантирует безопасность посещения.

### 8.3. Жизненный цикл

`draft → submitted → under_review → approved → active`

Альтернативы:

`rejected`, `withdrawn`, `expired`, `suspended`, `superseded`.

### 8.4. Решение

`object.attestation.decide` — самостоятельная capability.

Решение должно содержать:

- проверку полномочий;
- проверку полноты;
- оценку существенности изменений;
- перечень проверенных доказательств;
- результат;
- мотивировку;
- срок действия;
- reviewer;
- ссылку на предыдущую версию.

Изменение существенных условий требует новой версии и повторного решения.

Непроверенная новая версия не становится active автоматически.

### 8.5. Отзыв

`object.attestation.withdraw` — отдельная операция.

Отзыв немедленно прекращает использование соответствующей версии как действующего заявления.

Если отозвано единственное действующее заявление, публичная карточка должна отображать отсутствие подтверждённых актуальных условий.

---

## §9. Эффективные полномочия и матрица действий

### 9.1. Общий принцип

Эффективное право на действие определяется пересечением всех применимых условий:

1. действующая Identity и сессия;
2. активный User;
3. допустимая связь UserPersonLink, если требуется Person;
4. действующее Membership;
5. действующая AuthorityVerification, если действие совершается от имени организации;
6. действующий ObjectRepresentationGrant с подходящим scope;
7. действующий PlatformRoleAssignment, если требуется системная роль;
8. PublicationGate;
9. отсутствие блокирующего PublicationRestriction;
10. соответствие объектному и tenant scope.

### 9.2. Приоритет запретов

Если хотя бы одно обязательное условие не выполнено, операция запрещена.

При конфликте разрешения и запрета приоритет имеет запрет.

Наличие более широкой роли не отменяет ограничение конкретного Grant или объекта.

### 9.3. Матрица операций

| Действие | Обязательные условия |
| --- | --- |
| Просмотр внутренней карточки | активная сессия и read capability |
| Редактирование фактов | Membership + AuthorityVerification + Grant `edit_factual_fields` |
| Подача на публикацию | действующие полномочия + Grant `submit_for_publication` |
| Публикация | действующая публикационная capability + PublicationGate + moderation decision |
| Управление событиями | Grant `manage_event_information` |
| Подача условий посещения | Grant `submit_access_conditions` |
| Решение по условиям посещения | независимая capability `object.attestation.decide` |
| Управление источниками | Grant `manage_object_sources` |
| Модерация | PlatformRoleAssignment + moderation capability + conflict check |
| Архивирование | `object.archive` + соответствующее основание |
| Снятие ограничения | специальная capability по типу restriction + решение |

### 9.4. Проверка в момент commit

Права проверяются не только при открытии интерфейса или начале редактирования.

Перед фиксацией изменения или публикации выполняется повторная проверка:

- статуса Membership;
- AuthorityVerification;
- Grant;
- PlatformRoleAssignment;
- версии объекта;
- PublicationRestriction;
- актуального решения модерации.

Если полномочия изменились между открытием формы и commit, операция отклоняется.

---

## §10. Конфликт интересов и независимость решений

### 10.1. ConflictCheck

Проверяются:

- текущее и историческое Membership;
- действующие и недавние Grant;
- участие в заявке;
- финансовая заинтересованность;
- договорные отношения;
- личная заинтересованность;
- участие в предыдущем решении;
- иные известные связи, способные повлиять на независимость.

Фиксированный срок проверки связей в 24 месяца не считается универсально достаточным.

Период и глубина проверки определяются типом решения и утверждённой политикой.

### 10.2. Самоотвод

Reviewer обязан заявить о конфликте интересов.

Решение приостанавливается до назначения независимого reviewer.

### 10.3. Разделение обязанностей

Лицо, подавшее заявку, не может единолично:

- подтвердить собственные полномочия;
- выдать себе Grant;
- утвердить собственную публикацию;
- снять ограничение, наложенное другим независимым процессом;
- рассмотреть собственную апелляцию.

---

## §11. Правовые основания и согласия

### 11.1. ProcessingPurpose

Поля:

- `purpose_id`;
- `name`;
- `description`;
- `status`;
- `approved_at`;
- `owner_role`.

### 11.2. LegalBasis

Поля:

- `legal_basis_id`;
- `basis_type`;
- `subject_scope`;
- `processing_purpose_ref`;
- `contract_ref`;
- `statutory_reference`;
- `assessment_ref`;
- `valid_from`;
- `valid_until`;
- `status`.

`subject_scope` определяет категории субъектов и не заменяет связь с конкретной ProcessingActivity.

`contract_ref` — структурированная ссылка на договор, а не произвольная строка.

Consent не считается основанием по умолчанию.

### 11.3. Consent

Поля:

- `consent_id`;
- `person_id`;
- `purpose_id`;
- `scope`;
- `status`;
- `granted_at`;
- `revoked_at`;
- `consent_evidence_ref`.

### 11.4. ConsentEvidence

Самостоятельная сущность доказательства согласия.

Поля:

- `evidence_id`;
- `consent_id`;
- `evidence_type`;
- `captured_at`;
- `policy_version`;
- `text_version`;
- `source_system`;
- `integrity_ref`;
- `retention_policy_ref`.

Доказательство согласия хранится только в объёме и сроке, обоснованных соответствующим основанием.

### 11.5. ProcessingActivity

Поля:

- `activity_id`;
- `purpose_ref`;
- `data_categories`;
- `subject_categories`;
- `legal_basis_ref`;
- `systems`;
- `processors`;
- `status`;
- `legal_review_status`;
- `responsible_role`;
- `review_due_at`.

Если правовое основание отсутствует, противоречиво или требует проверки, ProcessingActivity получает `suspended` либо `needs_legal_review` с запретом соответствующей обработки.

### 11.6. ProcessingReevaluation

Повторная оценка при:

- изменении цели;
- расширении состава данных;
- подключении нового поставщика;
- изменении трансграничной передачи;
- изменении правового основания;
- инциденте;
- изменении срока хранения.

---

## §12. DataSubjectRequest и LegalHold

### 12.1. DataSubjectRequest

Поля:

- `dsr_id`;
- `subject_person_id`;
- `request_type`;
- `request_scope`;
- `submitted_by`;
- `representative_grant_ref`;
- `status`;
- `responsible_role`;
- `received_at`;
- `due_at`;
- `resolution`;
- `rejected_with_reason`;
- `evidence_refs`.

Типы запросов задаются закрытым enum и включают применимые права субъекта: доступ, уточнение, прекращение обработки, отзыв согласия, удаление и иные предусмотренные правом требования.

### 12.2. Представитель субъекта

Представитель может подать запрос только в пределах действующего RepresentationGrant.

Матрица:

| Тип запроса | Требуемый scope |
| --- | --- |
| Доступ | `dsr.access` |
| Уточнение | `dsr.rectify` |
| Отзыв согласия | `dsr.consent_revoke` |
| Ограничение обработки | `dsr.restrict` |
| Удаление | `dsr.erase` |
| Прекращение обработки | `dsr.stop_processing` |

Представительство не распространяется автоматически на все типы запросов.

Проверяются:

- личность представителя;
- личность субъекта;
- scope;
- срок Grant;
- отсутствие отзыва;
- конфликт интересов;
- полномочие на конкретный тип запроса.

### 12.3. Отзыв представительства во время обработки

Если RepresentationGrant отозван:

1. новые действия представителя блокируются;
2. незавершённый DSR переводится в `representative_authority_review`;
3. субъект уведомляется по допустимому прямому каналу, если это возможно;
4. уже совершённые законные действия не отменяются автоматически;
5. дальнейшая обработка продолжается после подтверждения полномочий субъекта или нового представителя.

### 12.4. LegalHold

Поля:

- `legal_hold_id`;
- `subject_ref`;
- `data_scope_type`;
- `record_refs`;
- `data_category_refs`;
- `processing_activity_refs`;
- `legal_basis_ref`;
- `purpose`;
- `owner_role`;
- `created_at`;
- `review_due_at`;
- `expires_at`;
- `status`;
- `release_decision_ref`.

LegalHold должен ссылаться на конкретные записи, категории записей или однозначно определённый набор данных.

Недопустимо блокировать стирание всех данных субъекта только потому, что удержание касается части его данных.

### 12.5. Пересечение LegalHold и Erasure

Для каждого элемента данных определяется отдельный результат:

- удалить;
- ограничить доступ;
- сохранить на основании LegalHold;
- обезличить;
- псевдонимизировать;
- отложить до пересмотра.

LegalHold должен иметь правовое основание, владельца, цель, дату пересмотра и условие прекращения.

После снятия LegalHold ранее отложенные операции удаления возобновляются.

---

## §13. AuditEvent и SecurityEventLog

### 13.1. AuditEvent

Поля:

- `audit_event_id`;
- `actor_ref`;
- `action`;
- `target_type`;
- `target_ref`;
- `decision_ref`;
- `timestamp`;
- `environment`;
- `result`;
- `approved_field_set`;
- `integrity_ref`.

AuditEvent не должен содержать секреты, пароли, токены, полные документы или запрещённые значения полей.

### 13.2. Безопасное логирование

Применяется единая политика `redaction-before-logging`.

Она должна выполняться до передачи данных в:

- application logs;
- exception handlers;
- tracing;
- telemetry;
- error reporting;
- очереди сообщений;
- API gateway;
- audit pipeline;
- SecurityEventLog;
- диагностические события.

Запрещённое исходное значение не должно попадать в сообщение об ошибке, stack trace, payload очереди или диагностический контекст.

### 13.3. Rejection event

При отклонении запрещённого поля записываются:

- код причины;
- тип операции;
- идентификатор запроса;
- безопасная ссылка на источник;
- timestamp;
- результат.

Исходное запрещённое значение не сохраняется.

### 13.4. SecurityEventLog

Поля:

- `security_event_id`;
- `identity_ref`;
- `event_type`;
- `timestamp`;
- `risk_level`;
- `environment`;
- `integrity_ref`;
- `key_version`.

`identity_ref` должен учитывать provider, issuer, tenant и environment.

### 13.5. Ротация ключей

Плановая и экстренная ротация — разные процедуры.

Плановая:

1. создать K2;
2. начать создание новых ссылок с K2;
3. сохранить защищённую связь старых и новых reference;
4. пересчитать ссылки из исходного идентификатора внутри защищённого контура, если это допустимо;
5. проверить целостность mapping;
6. выполнить миграцию;
7. проверить полноту;
8. отозвать K1 после подтверждения завершения.

Нельзя вычислить `HMAC(K2)` из старого `HMAC(K1)` без исходного идентификатора или защищённого mapping.

Экстренная:

1. немедленно ограничить или отозвать скомпрометированный ключ;
2. прекратить создание новых ссылок с ним;
3. определить затронутые записи;
4. выполнить контролируемое восстановление сопоставления;
5. зафиксировать частично мигрированные записи;
6. провести проверку целостности;
7. принять решение о повторном расчёте или сохранении ограниченного mapping;
8. документировать остаточные риски.

### 13.6. Потеря исходного идентификатора

Если исходный идентификатор и защищённое mapping утрачены, старые HMAC нельзя достоверно преобразовать в новые.

Такие записи переводятся в отдельное состояние `reference_unrecoverable`.

Система не должна выдавать ложное утверждение об успешной миграции.

---

## §14. RetentionPolicy, резервные копии и удаление

### 14.1. RetentionPolicy

Поля:

- `retention_policy_id`;
- `data_class`;
- `purpose`;
- `legal_basis_ref`;
- `retention_start_event`;
- `retention_period`;
- `review_interval`;
- `deletion_action`;
- `legal_hold_behavior`;
- `backup_behavior`;
- `owner_role`;
- `approved_at`;
- `version`.

Универсальные сроки хранения не задаются без правового и операционного обоснования.

### 14.2. Резервные копии

Удаление в основной системе не гарантирует мгновенного удаления всех резервных копий.

Поэтому:

- резервные копии имеют собственную RetentionPolicy;
- доступ к ним ограничен;
- восстановление не должно автоматически возвращать удалённые данные в рабочее состояние;
- после восстановления применяется журнал удалений;
- LegalHold применяется только в определённом scope;
- результаты повторного применения удалений фиксируются.

### 14.3. Erasure outcome

Для каждой системы фиксируются:

- `system_ref`;
- `data_scope`;
- `requested_action`;
- `actual_action`;
- `status`;
- `completed_at`;
- `exception_code`;
- `evidence_ref`.

Возможные результаты:

`deleted`, `anonymized`, `pseudonymized`, `restricted`, `retained_under_legal_hold`, `failed`, `not_applicable`.

---

## §15. Capability-контракты

Capabilities разделены по процессам и не объединяются в одну неограниченную административную операцию.

### 15.1. Идентичность и учётная запись

- `user.close.request`;
- `user.close.review`;
- `user.close.execute`;
- `user.close.complete`;
- `identity.link`;
- `identity.unlink`;
- `identity.revoke`;
- `identity.compromise.report`.

### 15.2. Представительство

- `representation.submit`;
- `representation.decide`;
- `representation.revoke`;
- `authority.submit`;
- `authority.decide`;
- `authority.revoke`.

### 15.3. Организация и объекты

- `organization.create_demo`;
- `organization.requisites.submit`;
- `organization.requisites.verify`;
- `object.representation.claim`;
- `object.representation.decide`;
- `object.representation.revoke`;
- `object.management.submit`;
- `object.management.decide`;
- `object.management.appeal`;
- `object.management.appeal.decide`.

### 15.4. Контент и публикация

- `object.edit`;
- `object.source.manage`;
- `object.publish.submit`;
- `object.publish.decide`;
- `object.publication.restrict`;
- `object.publication.restriction.lift`;
- `object.archive`;
- `object.event.cancel`;
- `object.editorial.manage`.

Используется единый namespace `object.publication.*`. Старые варианты именования не применяются.

### 15.5. Условия посещения

- `object.attestation.submit`;
- `object.attestation.decide`;
- `object.attestation.withdraw`;
- `object.attestation.suspend`;
- `object.attestation.reactivate`.

### 15.6. DSR и правовые основания

- `consent.grant`;
- `consent.revoke`;
- `data_subject_request.submit`;
- `data_subject_request.review`;
- `data_subject_request.process`;
- `data_subject_request.resolve`;
- `person.erasure.assess`;
- `person.erasure.execute`;
- `person.erasure.verify`;
- `user.closure.review`;
- `user.closure.execute`;
- `legal_hold.create`;
- `legal_hold.review`;
- `legal_hold.release`;
- `retention_policy.manage`;
- `processing_activity.suspend`;
- `processing_activity.resume`.

### 15.7. Безопасность

- `security.incident.create`;
- `security.incident.update`;
- `security.incident.close`;
- `security.key_rotation.initiate`;
- `security.key_rotation.review`;
- `security.key_rotation.complete`.

### 15.8. Правила capability

Каждая capability должна иметь:

- определённый субъект;
- объект и scope;
- допустимые состояния;
- предусловия;
- постусловия;
- основание;
- аудит;
- идемпотентность, если применимо;
- правила отказа;
- требования к разделению обязанностей.

Широкая capability `erasure.workflow.manage` не используется.

---

## §16. Роли и ответственность

Предусматриваются роли:

- `TRAVELER`;
- `ORG_OWNER`;
- `ORG_ADMIN`;
- `CONTENT_EDITOR`;
- `SAFETY_CONTACT`;
- `ORG_ANALYST`;
- `RUSTURISTO_MODERATOR`;
- `RUSTURISTO_COMPLIANCE`;
- `RUSTURISTO_ADMIN`.

Роль не предоставляет автоматически все возможные capabilities.

Доступ формируется по принципу role + scope + current grants + state constraints.

### 16.1. Ответственные

Для каждого процесса должен быть определён `responsible_role`.

Для DSR, SecurityIncident, LegalHold, модерации и апелляций отсутствие назначенного ответственного блокирует автоматическое продолжение процесса.

До назначения постоянных ответственных в проекте RusTuristo нельзя подразумевать, что соответствующие роли фактически заняты.

---

## §17. Обязательные инварианты

1. User не равен Person.
2. Identity не подтверждает юридические полномочия.
3. Membership не равен AuthorityVerification.
4. AuthorityVerification не равен ObjectRepresentationGrant.
5. ObjectManagementClaim не равен Grant.
6. PlatformRoleAssignment не заменяет полномочия организации.
7. Primary Identity должна быть действующей.
8. У User не более одной primary Identity.
9. Отзыв Identity не означает автоматический отзыв RepresentationGrant.
10. Компрометация Identity немедленно блокирует соответствующие сессии и операции.
11. Закрытие User и стирание Person — разные процессы.
12. Удаление Person учитывает все связанные User и системы.
13. LegalHold ограничен конкретным scope.
14. LegalHold не блокирует удаление несвязанных данных.
15. Истечение Grant не создаёт нового Grant автоматически.
16. Отзыв AuthorityVerification инициирует пересмотр зависимых Grant.
17. Объект может иметь несколько независимых Grant.
18. Единственный owner_organization_id не является источником истины.
19. Редакционная запись не подтверждает право представительства.
20. EditorialRecord имеет собственную версию и историю.
21. ObjectManagementClaim не предоставляет права до решения.
22. Апелляцию рассматривает независимый reviewer.
23. Reviewer обязан заявить о конфликте интересов.
24. PublicationGate проверяется при публикации.
25. Полномочия повторно проверяются на commit.
26. PublicationRestriction имеет тип, scope и основание.
27. Ограничение нельзя снять ролью, не имеющей соответствующей capability.
28. ModerationDecision относится к конкретной версии и content hash.
29. Для версии и hash существует не более одного действующего решения.
30. Конкурирующие решения обрабатываются транзакционно.
31. Attestation имеет самостоятельный жизненный цикл.
32. Новая существенная версия Attestation не становится active автоматически.
33. Отзыв Attestation прекращает её использование как действующей.
34. Объявленные условия посещения не являются сертификацией безопасности.
35. ObjectSource содержит permitted_use и attribution.
36. RetentionPolicy не назначает универсальные сроки без основания.
37. Запрещённые поля не попадают в журналы и диагностические каналы.
38. Старый HMAC не преобразуется в новый без исходного идентификатора или защищённого mapping.
39. DEMO-данные не переносятся автоматически в PRODUCTION.
40. DSR представителя ограничен действующим scope и конкретным типом запроса.

---

## §18. Сценарии обязательной проверки S10–S19

### S10. Стирание Person при наличии единственного org_admin

**Дано:** Person связан с User, который является единственным org_admin организации.

**Когда:** поступает запрос на стирание Person.

**Тогда:**

- запускается PersonErasureWorkflow;
- UserClosureWorkflow не подменяет его;
- Membership пересматривается;
- организация переходит в `transition_pending`, если теряет необходимое управление;
- назначение нового admin выполняется отдельным процессом;
- стирание Person не блокируется только из-за отсутствия admin;
- сохраняются только данные с отдельным основанием.

### S11. Истечение ObjectRepresentationGrant

**Дано:** у объекта несколько Grant от разных организаций с разными scope.

**Когда:** один Grant истекает.

**Тогда:**

- истёкший Grant перестаёт давать права;
- остальные Grant не меняются;
- эффективные права пересчитываются по каждому действию;
- единственный owner не выбирается произвольно;
- история решений сохраняется.

### S12. Компрометация Identity представителя

**Дано:** Identity представителя скомпрометирована.

**Когда:** поступает подтверждённое событие компрометации.

**Тогда:**

- сессии отзываются;
- Identity блокируется;
- связанные операции останавливаются;
- создаётся SecurityIncident;
- RepresentationGrant и AuthorityVerification не отзываются автоматически;
- проводится отдельная проверка юридических полномочий;
- восстановление аутентификации и восстановление представительства проходят независимо.

### S13. EditorialRecord → претензия организатора → спор

**Дано:** существует опубликованный EditorialRecord.

**Когда:** организатор заявляет право управлять объектом.

**Тогда:**

- создаётся ObjectManagementClaim;
- текущая редакционная версия сохраняется;
- доказательства заявителя проверяются;
- конфликт интересов reviewer проверяется;
- Grant не создаётся автоматически;
- спор может быть обжалован;
- апелляцию рассматривает независимое лицо;
- содержание не передаётся заявителю без соответствующих прав.

### S14. Существенное изменение AccessConditionsAttestation

**Дано:** существует активная Attestation версии N.

**Когда:** организация подаёт существенно изменённую версию N+1.

**Тогда:**

- создаётся новая версия;
- версия N сохраняет историю;
- N+1 получает `submitted`;
- выполняется проверка полномочий и доказательств;
- `object.attestation.decide` принимает отдельное решение;
- до одобрения N+1 не становится active;
- при отзыве N карточка показывает отсутствие актуального подтверждения, если другой действующей версии нет.

### S15. Конкурирующие ModerationDecision

**Дано:** два reviewer одновременно рассматривают одну версию и content hash.

**Когда:** оба пытаются зафиксировать решение.

**Тогда:**

- транзакционная проверка допускает не более одного действующего решения;
- второй commit отклоняется как конфликт;
- устаревшая версия не публикуется;
- повтор запроса идемпотентен;
- замена решения требует явного supersedes.

### S16. LegalHold пересекается с Erasure

**Дано:** LegalHold охватывает только часть записей Person.

**Когда:** поступает запрос на стирание всех данных.

**Тогда:**

- удерживаемые записи сохраняются в указанном scope;
- остальные допустимые к удалению данные удаляются;
- по каждому набору записей фиксируется отдельный outcome;
- LegalHold имеет основание и дату пересмотра;
- после release отложенное удаление возобновляется.

### S17. Запрещённое поле в AuditEvent

**Дано:** запрос содержит запрещённое значение.

**Когда:** формируется AuditEvent и возникает ошибка.

**Тогда:**

- redaction выполняется до логирования;
- исходное значение не попадает в exception;
- tracing, queues, gateway и error reporting получают только безопасные данные;
- создаётся rejection event без исходного значения;
- нарушение фиксируется как SecurityEvent при необходимости.

### S18. Ротация HMAC-ключей

**Дано:** существуют ссылки, созданные K1.

**Когда:** выполняется ротация на K2.

**Тогда:**

- новые ссылки создаются с K2;
- старые ссылки сопоставляются через защищённый mapping или исходный идентификатор;
- целостность mapping проверяется;
- частично мигрированные записи имеют отдельный статус;
- при компрометации K1 применяется emergency procedure;
- утрата исходного идентификатора не маскируется фиктивным пересчётом;
- K1 отзывается только после подтверждённой процедуры либо экстренно при компрометации с фиксацией остаточного риска.

### S19. Представитель подаёт DSR за субъекта

**Дано:** представитель подаёт запрос от имени Person.

**Когда:** проверяется его право на конкретный тип DSR.

**Тогда:**

- проверяется RepresentationGrant;
- проверяется точный scope;
- проверяется срок и статус;
- проверяется отсутствие конфликта интересов;
- отзыв Grant во время процесса останавливает новые действия представителя;
- субъект уведомляется напрямую, когда это возможно и допустимо;
- незавершённый запрос переводится на проверку полномочий.

---

## §19. Открытые вопросы и условия перехода

### 19.1. Открытые вопросы

До проектирования ER и production API требуется отдельно утвердить:

1. окончательный перечень типов организаций;
2. допустимые типы доказательств полномочий;
3. правила хранения документов организаций;
4. окончательные сроки RetentionPolicy по классам данных;
5. правовую классификацию сценариев обработки;
6. процедуру назначения независимого reviewer;
7. перечень систем, охватываемых ErasureWorkflow;
8. правила уведомления субъектов;
9. модель ключевого управления и восстановления;
10. окончательный формат capability-контрактов;
11. правила обработки данных несовершеннолетних;
12. безопасный порядок доступа к документам при их проверке;
13. требования к резервным копиям и восстановлению;
14. порядок назначения ответственных лиц.

### 19.2. Условия перехода к ER

Переход к ER-модели не разрешается автоматически.

Необходимы:

- повторная проверка всех 45 исходных находок;
- проверка 40 инвариантов;
- прохождение S10–S19;
- проверка связей между сущностями;
- устранение неоднозначности кардинальностей;
- проверка правовых оснований;
- согласование владельцев процессов;
- отдельное решение основателя.

### 19.3. Условия production

Production требует отдельного архитектурного, правового, безопасностного и операционного допуска.

Настоящий документ такого допуска не предоставляет.

### 19.4. Управление версиями

Изменения модели фиксируются через новые версии и журнал изменений.

Нельзя менять смысл уже принятых сущностей незаметно или задним числом.

Текущая редакция v0.7 имеет статус PROPOSED и не заменяет принятые ADR до отдельного решения основателя.
