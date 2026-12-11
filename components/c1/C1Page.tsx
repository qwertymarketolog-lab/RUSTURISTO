"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { getPlaces } from "@/lib/content";
import { useC1 } from "@/components/c1/C1Provider";

const titles: Record<string, string> = {
  home: "Главная", trips: "Мои поездки", newTrip: "Создание поездки", details: "Детали поездки", edit: "Редактор маршрута",
  favorites: "Избранное", reviews: "Мои отзывы", notifications: "Уведомления", profile: "Мой профиль", settings: "Настройки", security: "Безопасность",
};

function PageHeading({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return <div className="rt-c1-page-heading"><div><span className="rt-c1-eyebrow">КАБИНЕТ ТУРИСТА · ДЕМО</span><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

function EmptyState({ title, text, href, action }: { title: string; text: string; href?: string; action?: string }) {
  return <div className="rt-c1-empty"><span aria-hidden="true">◇</span><h2>{title}</h2><p>{text}</p>{href && <Link className="rt-c1-button" href={href}>{action ?? "Перейти"}</Link>}</div>;
}

export function C1Page({ sections = [] }: { sections?: string[] }) {
  const router = useRouter();
  const state = useC1();
  const places = getPlaces();
  const [selectedPlace, setSelectedPlace] = useState(places[0]?.id ?? "");
  const [showDelete, setShowDelete] = useState(false);
  const [deletePhrase, setDeletePhrase] = useState("");
  const [tripTitle, setTripTitle] = useState("");
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const section = sections[0] ?? "home";
  const isNew = section === "trips" && sections[1] === "new";
  const isEdit = section === "trips" && sections.length === 3 && sections[2] === "edit";
  const tripId = section === "trips" && sections[1] && sections[1] !== "new" ? sections[1] : "";
  const trip = state.trips.find((item) => item.id === tripId);
  const favoritePlaces = useMemo(() => places.filter((place) => state.favorites.includes(place.id)), [places, state.favorites]);
  const title = isNew ? titles.newTrip : isEdit ? titles.edit : tripId ? titles.details : (titles[section] ?? titles.home);

  function createTrip(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!tripTitle.trim()) return;
    const id = state.createTrip({ title: tripTitle.trim(), destination: destination.trim(), startDate, endDate });
    router.push("/account/trips/" + id);
  }

  const createAction = <Link className="rt-c1-button" href="/account/trips/new">＋ Создать поездку</Link>;

  if (isNew) return <><PageHeading title={title} description="Создайте локальную демонстрационную поездку. Данные не отправляются на сервер." /><form className="rt-c1-panel rt-c1-form" onSubmit={createTrip}><label>Название поездки<input required maxLength={80} value={tripTitle} onChange={(event) => setTripTitle(event.target.value)} placeholder="Например, Выходные на Урале" /></label><label>Направление (необязательно)<input value={destination} onChange={(event) => setDestination(event.target.value)} placeholder="Регион или идея поездки" /></label><div className="rt-c1-form-grid"><label>Дата начала<input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} /></label><label>Дата окончания<input type="date" min={startDate || undefined} value={endDate} onChange={(event) => setEndDate(event.target.value)} /></label></div><div className="rt-c1-actions"><button className="rt-c1-button" type="submit">Создать в демо-сессии</button><Link className="rt-c1-button is-secondary" href="/account/trips">Отмена</Link></div><p className="rt-c1-hint">Сохранение доступно только до перезагрузки этой вкладки.</p></form></>;

  if (isEdit) {
    if (!trip) return <><PageHeading title={title} description="Поездка не найдена в текущей демо-сессии." /><EmptyState title="Нет такой поездки" text="Создайте поездку или вернитесь к списку." href="/account/trips" /></>;
    const selected = places.find((place) => place.id === selectedPlace);
    return <><PageHeading title={title} description={"Добавляйте объекты каталога в маршрут «" + trip.title + "»."} /><section className="rt-c1-panel"><h2>Добавить объект в День 1</h2>{places.length ? <><label className="rt-c1-field">Объект каталога<select value={selectedPlace} onChange={(event) => setSelectedPlace(event.target.value)}>{places.map((place) => <option key={place.id} value={place.id}>{place.name}</option>)}</select></label><button className="rt-c1-button" disabled={!selected} onClick={() => selected && state.addPlaceToTrip(trip.id, selected.id)}>＋ Добавить в маршрут</button></> : <p>Каталог пока пуст.</p>}<p className="rt-c1-hint">В список попадают только существующие синтетические DEMO-объекты. Маршруты, расстояния и время в пути не рассчитываются.</p></section><section className="rt-c1-panel"><h2>Состав маршрута</h2>{trip.items.length ? <ul className="rt-c1-list">{trip.items.map((item) => <li key={item.id}><span>{places.find((place) => place.id === item.placeId)?.name ?? "Объект каталога"}</span><small>{item.dayLabel}</small></li>)}</ul> : <p className="rt-c1-muted">Пока нет добавленных объектов.</p>}</section><Link className="rt-c1-text-link" href={"/account/trips/" + trip.id}>← К деталям поездки</Link></>;
  }

  if (tripId) {
    if (!trip) return <><PageHeading title={title} description="Поездка не найдена в текущей демо-сессии." /><EmptyState title="Поездка недоступна" text="Возможно, страница открыта после перезагрузки. Создайте новую демо-поездку." href="/account/trips/new" action="Создать поездку" /></>;
    return <><PageHeading title={title} description="Сводка и состав демонстрационной поездки." action={<Link className="rt-c1-button" href={"/account/trips/" + trip.id + "/edit"}>Редактировать маршрут</Link>} /><section className="rt-c1-panel"><div className="rt-c1-trip-title"><div><span className="rt-c1-status">ДЕМО · ЧЕРНОВИК</span><h2>{trip.title}</h2><p>{trip.destination || "Направление не указано"}</p></div></div><div className="rt-c1-detail-grid"><div><small>Начало</small><b>{trip.startDate || "Не указано"}</b></div><div><small>Окончание</small><b>{trip.endDate || "Не указано"}</b></div><div><small>Объектов в плане</small><b>{trip.items.length}</b></div></div></section><section className="rt-c1-panel"><h2>План поездки</h2>{trip.items.length ? <ul className="rt-c1-list">{trip.items.map((item) => <li key={item.id}><span>{places.find((place) => place.id === item.placeId)?.name ?? "Объект каталога"}</span><small>{item.dayLabel}</small></li>)}</ul> : <EmptyState title="Маршрут пока пуст" text="Добавьте демонстрационные объекты из каталога." href={"/account/trips/" + trip.id + "/edit"} action="Открыть редактор" />}</section></>;
  }

  if (section === "trips") return <><PageHeading title={title} description="Ваши поездки в рамках текущей демонстрационной сессии." action={createAction} />{state.trips.length ? <div className="rt-c1-card-grid">{state.trips.map((item) => <article className="rt-c1-panel" key={item.id}><span className="rt-c1-status">ДЕМО · ЧЕРНОВИК</span><h2>{item.title}</h2><p>{item.destination || "Направление не указано"}</p><small>{item.startDate || "Дата не указана"} · {item.items.length} объектов</small><Link className="rt-c1-text-link" href={"/account/trips/" + item.id}>Открыть поездку →</Link></article>)}</div> : <EmptyState title="Поездок пока нет" text="Создайте первую поездку — она будет доступна только в этой сессии." href="/account/trips/new" action="Создать поездку" />}</>;

  if (section === "favorites") return <><PageHeading title={title} description="Избранные объекты из синтетического каталога." /><section className="rt-c1-panel"><label className="rt-c1-field">Добавить объект<select value={selectedPlace} onChange={(event) => setSelectedPlace(event.target.value)}><option value="">Выберите объект</option>{places.map((place) => <option key={place.id} value={place.id}>{place.name}</option>)}</select></label><button className="rt-c1-button" disabled={!selectedPlace} onClick={() => selectedPlace && state.toggleFavorite(selectedPlace)}>Добавить в избранное</button></section>{favoritePlaces.length ? <div className="rt-c1-card-grid">{favoritePlaces.map((place) => <article className="rt-c1-panel" key={place.id}><h2>{place.name}</h2><p>{place.description}</p><div className="rt-c1-actions"><Link className="rt-c1-text-link" href={"/place/" + place.slug}>Карточка объекта</Link><button className="rt-c1-button is-secondary" onClick={() => state.toggleFavorite(place.id)}>Убрать</button></div></article>)}</div> : <EmptyState title="Избранное пока пусто" text="Выберите объект из демонстрационного каталога выше или откройте каталог." href="/catalog" action="Открыть каталог" />}</>;

  if (section === "reviews") return <><PageHeading title={title} description="Раздел личных отзывов в прототипе." /><EmptyState title="Отзывов пока нет" text="Публикация отзывов и рейтингов не реализована. Мы не показываем вымышленные отзывы и оценки." /></>;

  if (section === "notifications") {
    const unreadCount = state.notifications.filter((item) => !item.read).length;
    return <><PageHeading title={title} description="Примеры системных сообщений. Реальная доставка уведомлений не подключена." action={unreadCount > 0 ? <button className="rt-c1-button is-secondary" onClick={state.markAllNotificationsRead}>Прочитать всё</button> : undefined} /><section className="rt-c1-panel"><b>Непрочитанных: {unreadCount}</b><p className="rt-c1-hint">Статус сообщений хранится только в текущей демо-сессии.</p></section>{state.notifications.map((item) => <article className={"rt-c1-panel rt-c1-notification" + (item.read ? " is-read" : "")} key={item.id}><div><span className="rt-c1-status">{item.read ? "ПРОЧИТАНО" : "НОВОЕ · ДЕМО"}</span><h2>{item.title}</h2><p>{item.message}</p></div>{!item.read && <button className="rt-c1-button is-secondary" onClick={() => state.markNotificationRead(item.id)}>Отметить прочитанным</button>}</article>)}</>;
  }

  if (section === "profile") return <><PageHeading title={title} description="Демонстрационный профиль без персональных данных." /><section className="rt-c1-panel"><div className="rt-c1-profile"><div className="rt-c1-avatar">Д</div><div><span className="rt-c1-status">DEMO PROFILE</span><h2>Демо-пользователь</h2><p>Регион интерфейса: Свердловская область</p></div></div><div className="rt-c1-detail-grid"><div><small>Имя</small><b>Демо-пользователь</b></div><div><small>Контактные данные</small><b>Не заданы</b></div><div><small>Статус</small><b>Только демонстрация</b></div></div><p className="rt-c1-hint">Редактирование реального профиля и загрузка персональных данных отключены.</p></section></>;

  if (section === "settings") return <><PageHeading title={title} description="Переключатели меняют только локальное состояние интерфейса." /><section className="rt-c1-panel rt-c1-settings">{([[ "productUpdates", "Информационные сообщения", "Демонстрационная настройка уведомлений о продукте." ], ["tripReminders", "Напоминания о поездках", "Локальная настройка напоминаний для прототипа."], ["quietMode", "Тихий режим", "Визуальный переключатель без управления реальной доставкой."]] as const).map(([key, label, description]) => <div className="rt-c1-setting-row" key={key}><div><b>{label}</b><p>{description}</p></div><button type="button" role="switch" aria-checked={state.preferences[key]} className={"rt-c1-toggle" + (state.preferences[key] ? " is-on" : "")} onClick={() => state.updatePreference(key, !state.preferences[key])}><span /></button></div>)}<p className="rt-c1-hint">Настройки не отправляются на сервер и не подписывают вас на email или push-рассылки.</p></section></>;

  if (section === "security") return <><PageHeading title={title} description="Безопасность и управление данными показаны только как UX-сценарий." /><section className="rt-c1-panel"><h2>Пароль и сессии</h2><p className="rt-c1-muted">Авторизация, смена пароля и управление активными сессиями не подключены.</p><div className="rt-c1-disabled-row"><span>Изменить пароль</span><button disabled className="rt-c1-button is-secondary">Недоступно в демо</button></div><div className="rt-c1-disabled-row"><span>Активные сессии</span><b>Нет данных</b></div></section><section className="rt-c1-panel rt-c1-danger"><h2>Запрос удаления аккаунта</h2><p>Это демонстрация интерфейса подтверждения. Реальный аккаунт не существует, запрос не отправляется и данные не удаляются.</p><button className="rt-c1-button is-danger" onClick={() => setShowDelete(true)}>Показать сценарий удаления</button>{state.deletionRequested && <p className="rt-c1-hint">Демо-сценарий подтверждён в текущей сессии. Реальное удаление не выполнялось.</p>}</section>{showDelete && <div className="rt-c1-modal-backdrop" role="presentation"><section className="rt-c1-modal" role="dialog" aria-modal="true" aria-labelledby="delete-title"><button className="rt-c1-modal-close" onClick={() => setShowDelete(false)} aria-label="Закрыть">×</button><h2 id="delete-title">Подтверждение демонстрационного сценария</h2><p>Введите слово УДАЛИТЬ. Это не удалит аккаунт и не отправит запрос.</p><label className="rt-c1-field">Подтверждение<input value={deletePhrase} onChange={(event) => setDeletePhrase(event.target.value)} /></label><div className="rt-c1-actions"><button disabled={deletePhrase !== "УДАЛИТЬ"} className="rt-c1-button is-danger" onClick={() => { state.requestDemoDeletion(); setShowDelete(false); setDeletePhrase(""); }}>Подтвердить демо</button><button className="rt-c1-button is-secondary" onClick={() => setShowDelete(false)}>Отмена</button></div></section></div>}</>;

  return <><PageHeading title={titles.home} description="Ваше пространство для планирования путешествий. Сейчас все функции работают в демонстрационном режиме." /><div className="rt-c1-welcome"><div><span className="rt-c1-eyebrow">ДОБРО ПОЖАЛОВАТЬ</span><h2>Планируйте путешествия в своём темпе</h2><p>Создавайте поездки, собирайте идеи и сохраняйте интересные места. Данные доступны только в текущей сессии.</p></div><Link href="/account/trips/new" className="rt-c1-button">＋ Новая поездка</Link></div><div className="rt-c1-metrics"><article><small>Мои поездки</small><b>{state.trips.length}</b><Link href="/account/trips">Открыть список →</Link></article><article><small>Избранное</small><b>{state.favorites.length}</b><Link href="/account/favorites">Посмотреть →</Link></article><article><small>Непрочитанные</small><b>{state.notifications.filter((item) => !item.read).length}</b><Link href="/account/notifications">Уведомления →</Link></article></div><div className="rt-c1-two-col"><section className="rt-c1-panel"><h2>Быстрые действия</h2><div className="rt-c1-quick-links"><Link href="/account/trips/new">Создать поездку <span>→</span></Link><Link href="/account/favorites">Посмотреть избранное <span>→</span></Link><Link href="/catalog">Найти место в каталоге <span>→</span></Link></div></section><section className="rt-c1-panel"><h2>Ближайшая поездка</h2>{state.trips[0] ? <><b>{state.trips[0].title}</b><p className="rt-c1-muted">{state.trips[0].startDate || "Дата не указана"}</p><Link className="rt-c1-text-link" href={"/account/trips/" + state.trips[0].id}>Открыть →</Link></> : <p className="rt-c1-muted">Пока нет запланированных поездок. Создайте первую поездку.</p>}</section></div><section className="rt-c1-panel"><div className="rt-c1-section-head"><h2>Недавние уведомления</h2><Link href="/account/notifications">Все уведомления →</Link></div>{state.notifications.slice(0, 2).map((item) => <div className="rt-c1-mini-notice" key={item.id}><b>{item.title}</b><p>{item.message}</p></div>)}</section></>;
}