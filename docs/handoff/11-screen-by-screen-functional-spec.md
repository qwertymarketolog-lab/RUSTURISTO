# 11. Подробное ТЗ по экранам RUSTURISTO

**Статус:** рабочая спецификация для оценки и проектирования.  
**Трассировка:** требования PRD 01, sitemap 02, UX/UI 03, data/API 05 и admin 06.  
**Правило:** неизвестные бизнес-значения не выдумывать; помечать TBD и блокировать публикацию, если поле обязательно.

## 1. Общие требования для всех экранов

### 1.1 Адаптивные диапазоны
- Mobile: 320–767 px.
- Tablet: 768–1023 px.
- Desktop: 1024 px и шире; контрольный макет 1440 px.
- Контентная ширина desktop — ограниченная, с читаемой длиной строки; не растягивать текст на весь экран.
- Проверить 320, 375, 768, 1024, 1440 px, landscape mobile и zoom 200%.
- На mobile интерактивные цели ориентировочно не менее 44×44 CSS px; sticky элементы не перекрывают контент и фокус.

### 1.2 Общие состояния
Каждый экран обязан иметь: loading/skeleton, loaded, empty (где применимо), error/retry, offline/partial fallback (где применимо), keyboard focus, disabled и permission-denied (для защищённых разделов). Успешные действия подтверждаются доступным status message/ toast.

### 1.3 Общие правила данных
- Публичный сайт получает только published content.
- Источник, дата проверки и владелец контента хранятся в CMS; публичное отображение — согласно редакционной политике.
- Неподтверждённые поля не превращать в факты.
- Любой пользовательский ввод валидируется на клиенте и сервере.
- Секреты и внутренние заметки никогда не возвращаются в публичный API.
- Все даты имеют определённый timezone/format; backend хранит timestamps в UTC.

## 2. SCR-01 Главная

**Цель:** быстро объяснить сервис и направить пользователя к объектам или маршрутам.  
**Аудитория:** гость. **Приоритет:** P0.

### Состав
1. Header: логотип, «Места», «Маршруты», поиск; профиль показывать только при включённом аккаунте.
2. Hero: заголовок/описание, search input, CTA «Найти места» и/или «Смотреть маршруты».
3. Curated sections: опубликованные подборки объектов и маршрутов, если они есть.
4. How it works / trust block: как читать дату проверки и сообщать об ошибке.
5. Footer: контакты и обязательные документы после подтверждения оператора/реквизитов.

### Действия
- Логотип → главная.
- «Места» → каталог объектов.
- «Маршруты» → каталог маршрутов.
- Enter/кнопка поиска → каталог с query в URL.
- Карточка → detail page.
- Footer links → соответствующие страницы.

### Валидация и поведение
- Поиск trim whitespace; пустой запрос не отправляет поиск, а фокусирует поле/показывает подсказку.
- Максимальная длина query — согласовать с API; базовый лимит 120 символов.
- Ошибка API не ломает header/footer; показать retry.
- Не отображать пустую подборку с заголовком без контента.
- Mobile: header компактный, навигация в menu; поиск остаётся доступен без сложного жеста.

### Приёмка
- Все ссылки работают; поиск сохраняется в URL.
- Нет горизонтального overflow на 320 px.
- Контентные секции скрываются, если API вернул пустой список.

## 3. SCR-02 Каталог объектов

**Цель:** найти объект по запросу и фильтрам. **Приоритет:** P0.

### Состав
- Breadcrumbs, H1, пояснение.
- Search field.
- Filters: регион, категория; дополнительные только после подтверждения атрибутов.
- Sort: релевантность (default), по алфавиту; иные сортировки согласовать.
- Result list/grid; card: image, title, category, region, short description.
- Pagination или «Показать ещё».
- Clear filters, result count (только если backend отдаёт корректный total).

### Действия и URL
- Изменение фильтра обновляет query params и результаты.
- Back/forward браузера восстанавливает query/filter/sort/page.
- Clear all сбрасывает фильтры, сохраняя допустимый query.
- Карточка открывает slug URL.
- Mobile filter button открывает drawer/bottom sheet; Apply/Reset закрывают его и обновляют URL.
- Пагинация возвращает к началу списка, но сохраняет контекст заголовка.

### Валидация
- Неизвестные region/category IDs игнорировать безопасно или возвращать 400 по контракту; UI нормализует состояние.
- page >= 1; pageSize ограничен сервером.
- Query ограничить 120 символами; не строить SQL напрямую из пользовательской строки.
- Debounce 250–400 ms допустим; Enter всегда инициирует поиск.
- При быстром изменении фильтров отменять/игнорировать устаревшие ответы.

### Состояния
- Loading skeleton карточек.
- Empty: «Ничего не найдено», показать сброс и изменение запроса.
- Error: повторить запрос; старые данные не выдавать как новые без маркировки.
- No image: нейтральный placeholder, не случайное фото.
- Mobile drawer: focus trap, Escape закрывает, фокус возвращается на trigger.

### Приёмка
- Фильтры сочетаются и отражаются в URL.
- Back/forward корректно восстанавливает состояние.
- Empty/error доступны screen reader и клавиатуре.

## 4. SCR-03 Карточка объекта

**Цель:** предоставить достоверную информацию и следующие действия. **Приоритет:** P0.

### Состав
- Breadcrumbs; title; category; region/address.
- Gallery (0..N images), caption/alt; отсутствие изображений допустимо.
- Summary/full description.
- Fact list: контакты, часы, стоимость, доступность — только заполненные и подтверждённые поля.
- Map preview + external navigation link, если адрес/координаты и провайдер согласованы.
- Data trust block: last verified, source label/description по редакционной политике.
- Related routes, если есть.
- «Сообщить об ошибке» / «Предложить исправление».

### Действия
- Галерея: открыть image viewer, next/previous, Escape, закрытие.
- Адрес: копировать или открыть внешнюю карту, если link разрешён.
- Related route → route detail.
- Report → форма/диалог с типом обращения и описанием.
- Внешние контакты открываются безопасно (rel noopener при новом окне).

### Валидация формы обращения
- Тип обращения обязателен; описание 10–2000 символов после trim.
- Контакт необязателен по умолчанию; если введён email — форматная проверка.
- Согласие/уведомление о privacy — в соответствии с юридически утверждённым текстом; не ставить checkbox заранее.
- Rate limit, honeypot/CAPTCHA при обоснованной антиспам-политике.
- После отправки показывать success и не повторять POST при повторном клике; использовать idempotency/deduplication подход.

### Ошибки
- 404 для отсутствующего/неопубликованного slug; не раскрывать draft.
- Неудачная загрузка фото — placeholder.
- Карта недоступна — адрес и текстовый fallback.
- Частично отсутствующие данные — скрыть блок, не показывать фиктивные нули.

### Приёмка
- Публичный API не отдаёт draft и internal notes.
- Все внешние ссылки проверены; фото имеют права/alt.
- Форма сохраняет обращение и показывает подтверждение.

## 5. SCR-04 Каталог маршрутов и детальная страница маршрута

**Цель:** выбрать и изучить самостоятельный маршрут. **Приоритет:** P0 для route list/detail.

### Каталог маршрутов
- Search, region filter, cards (title, region, summary, verified duration/distance if available).
- URL query state, pagination, loading/empty/error — поведение аналогично каталогу объектов.

### Детальная страница
- Title, summary, region, cover, editorial notes.
- Duration/distance/difficulty — только если методика расчёта/источник зафиксированы.
- Map с упорядоченными stops.
- Stop list: sequence number, title, excerpt, optional linked place, optional audio.
- Notices: сезонность, ограничения, безопасность — только редакционно проверенный текст.
- CTA на аудиогид — только при published audio.

### Действия
- Stop click → scroll/focus на stop или place detail; поведение одинаково на карте и в списке.
- «Открыть аудиогид» → аудиостраница маршрута.
- Внешняя навигация — только если link создан из валидных координат/адреса и выбран провайдер.
- Share — native share API с fallback «Скопировать ссылку».

### Валидация и ошибки
- Порядок точек задаётся полем sequence; дубли sequence запрещены на backend.
- Route без stops не публикуется (если это не отдельный тип контента).
- Если карта не загрузилась, stop list остаётся полноценным.
- Координаты валидируются по диапазонам lat [-90,90], lon [-180,180].
- Недоступный stop не должен ломать весь маршрут; отобразить безопасный fallback.

### Приёмка
- Порядок точек одинаков в API, карте и списке.
- Маршрут usable без карты.
- Не публиковать неподтверждённые safety claims.

## 6. SCR-05 Аудиогид / аудиоплеер

**Цель:** вручную прослушать аудиофрагменты маршрута. **Приоритет:** P0 условно — только если контент подготовлен и права подтверждены; иначе UI/данные отключены до наполнения.

### Состав
- Название маршрута и текущей точки.
- Audio element/player: play/pause, seek, elapsed/remaining, progress, volume только если уместно.
- Playlist опубликованных фрагментов.
- Transcript/text description при наличии.
- Ссылка на страницу маршрута и связанную карточку объекта.

### События и состояния
- idle → loading → playing → paused → ended.
- Error: media unavailable / network / unsupported; показать retry и transcript, если он существует.
- Seek disabled до metadata; не позволять seek за пределы duration.
- Не autoplay; запуск только явным действием пользователя.
- Не просить разрешение GPS; никаких фоновых геолокационных треков.

### Валидация и безопасность
- URL media выдаётся только для published asset.
- Проверять MIME/type/size при загрузке в CMS; хранить в private/public object storage по выбранной политике.
- Не принимать произвольный URL от редактора без server-side allowlist/asset pipeline.
- Transcript проходит те же редакционные проверки, что и основной текст.

### Mobile
- Крупные play/pause и seek controls; корректная работа с системными media controls — если поддерживается.
- Safe-area bottom; mini-player не перекрывает CTA/текст.
- Плеер сохраняет позицию только в пределах текущей сессии/локального устройства, если это отдельно согласовано.

### Приёмка
- Нет autoplay и GPS.
- Все состояния воспроизводимы в тестах.
- При ошибке доступна текстовая альтернатива, если подготовлена.

## 7. SCR-06 Личный кабинет / профиль

**Статус:** FUTURE / NOT MVP без решения D-12. Не включать в базовую стоимость MVP.

### Возможный состав после утверждения
- Sign in / sign up, email verification, reset password.
- Profile settings, saved places/routes, consent settings, delete account/data request.
- Session management and logout from all devices — по выбранной auth-модели.

### Валидация и security
- Email normalized; password policy согласовать; не раскрывать существование email в reset flow.
- Rate limiting, CSRF protection, secure HttpOnly SameSite cookies, MFA для admin обязательно рассмотреть.
- Удаление аккаунта — подтверждение и документированная retention policy.
- Никаких платежей, RTP и балансов в профиле MVP.

### Приёмка
- Экран не реализуется в MVP без отдельного ADR/change request.
- Если макет создан, в Figma маркировать Future и не включать в MVP prototype как реализованный сценарий.

## 8. SCR-07 Админ-панель

**Цель:** управлять контентом без прямого доступа к БД. **Приоритет:** P0.

### 8.1 Общая оболочка
- Sidebar/nav, текущий пользователь и logout.
- Dashboard: counters только из реальных API; quick links.
- Global error boundary; breadcrumb; toast/status announcements.
- На mobile sidebar превращается в drawer; таблицы переходят в карточный режим или локальную прокрутку.

### 8.2 Список объектов/маршрутов/аудио
- Search, filters (status/category/region), sorting, pagination.
- Columns: title, status, updated_at, author, actions.
- Actions зависят от role/permission.
- Bulk archive/delete только после confirm и только при наличии отдельного permission.

### 8.3 Редактор контента
- Fields: title, slug, category, region, summary, body, media, contacts/facts, source, last_verified_at, SEO.
- Required markers и helper text.
- Slug auto-suggest из title, но ручная правка доступна; конфликт slug — server validation.
- Save draft; preview; submit for review; publish; archive.
- Dirty-state warning при уходе.
- Optimistic locking/version conflict: если документ изменён другим редактором, показать сравнение/перезагрузку, не перетирать молча.

### 8.4 Валидация
- Title: 3–120 chars.
- Slug: lowercase latin/digits/hyphen; 3–160 chars; unique.
- Summary: 0–300 chars (обязательность согласовать).
- Description: до 20 000 chars; sanitize rich text.
- Source/reference: обязательны для публикации по редакционной политике.
- Last verified date: не позже текущей даты; обязательна для полей, помечаемых «проверено».
- Media: MIME allowlist, лимит размера/количества задаёт storage policy; alt text обязателен для информативного изображения.
- URL: только http/https; блокировать javascript/data schemes.
- Coordinates: диапазоны lat/lon.
- Все правила повторно проверяются сервером.

### 8.5 Workflow и права
- draft → review → published → archived.
- Editor: create/edit own content, submit for review; publish только при отдельно выданном permission.
- Moderator: review submissions/feedback; не управляет ролями.
- Admin: user/role/config operations.
- Все permission checks — на backend, не только скрытием кнопок.
- Audit log для create/update/publish/archive/role change/login-sensitive events.

### 8.6 Модерация обращений
- Queue: new / in_progress / resolved / rejected.
- Detail: submitted data, linked content, timestamps, internal note.
- Actions: assign/status/resolve/reject; внутренние заметки недоступны public API.
- Контактные данные скрывать от ролей, которым они не нужны.

### Приёмка
- Нельзя выполнить запрещённое действие прямым API вызовом.
- Редактор не может управлять ролями.
- Publish требует обязательных полей и permission.
- Конфликт версий не приводит к тихой потере данных.

## 9. Сквозные критерии тестирования

| ID | Сценарий | Ожидаемый результат |
|---|---|---|
| UI-01 | Все страницы при 320 px | Нет горизонтального overflow |
| UI-02 | Keyboard navigation | Логичный порядок и видимый focus |
| UI-03 | Screen reader | Заголовки, labels, status messages корректны |
| UI-04 | API 500 | Понятная ошибка и безопасный retry |
| UI-05 | Медленная сеть | Skeleton; нет скачков критичного layout |
| UI-06 | Empty catalog | Empty state и действие сброса |
| UI-07 | Draft URL публично | 404/без доступа к draft данным |
| UI-08 | Audio source error | Ошибка, retry, transcript если есть |
| UI-09 | Map provider failure | Текстовый список точек доступен |
| UI-10 | Role bypass | Backend возвращает 403 |
| UI-11 | Unsaved editor changes | Предупреждение при уходе |
| UI-12 | Invalid form | Поля и summary показывают ошибки |
| UI-13 | Slow repeated submit | Нет дублей обращений |
| UI-14 | Browser back/forward | Каталог восстанавливает query state |
| UI-15 | 200% zoom | Содержание и действия остаются доступны |

## 10. Definition of Done для каждого экрана

Экран считается готовым, если:
- реализованы состояния из этого ТЗ;
- mobile/tablet/desktop проверены;
- нет blocker/critical дефектов;
- unit/integration/E2E проверки для значимого поведения проходят;
- keyboard/accessibility smoke test пройден;
- аналитические события согласованы и не содержат лишних персональных данных;
- API errors, empty data и unavailable third-party integrations обработаны;
- Figma и реализация не расходятся по ключевым состояниям;
- владелец продукта принял сценарий на staging.
