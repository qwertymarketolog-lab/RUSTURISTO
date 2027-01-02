"use client";

import { useState } from "react";
import Link from "next/link";
import type { Place } from "@/lib/types";
import type { DemoTrip } from "@/features/account/trips/model";

interface TripRouteEditorProps {
  trip: DemoTrip;
  places: Place[];
  onAddPlace: (tripId: string, placeId: string, dayNumber: number) => void;
  onAddDay: (tripId: string) => void;
  onMoveItem: (tripId: string, itemId: string, dayNumber: number) => void;
  onReorderItem: (tripId: string, itemId: string, direction: -1 | 1) => void;
  onRemoveItem: (tripId: string, itemId: string) => void;
}

export function TripRouteEditor({
  trip,
  places,
  onAddPlace,
  onAddDay,
  onMoveItem,
  onReorderItem,
  onRemoveItem,
}: TripRouteEditorProps) {
  const [selectedPlace, setSelectedPlace] = useState(places[0]?.id ?? "");
  const [placeSearch, setPlaceSearch] = useState("");
  const [selectedDay, setSelectedDay] = useState(1);
  const selected = places.find((place) => place.id === selectedPlace);
  const filteredPlaces = places.filter((place) =>
    (place.name + " " + place.description).toLocaleLowerCase("ru").includes(placeSearch.toLocaleLowerCase("ru")),
  );

  return (
    <>
      <section className="rt-c1-panel">
        <div className="rt-c1-section-head">
          <h2>Каталог мест</h2>
          <span className="rt-c1-status">DEMO · КАТАЛОГ</span>
        </div>
        <label className="rt-c1-field">
          Поиск по названию и описанию
          <input
            value={placeSearch}
            onChange={(event) => setPlaceSearch(event.target.value)}
            placeholder="Например, музей или парк"
          />
        </label>
        {places.length ? (
          <>
            <label className="rt-c1-field">
              Добавить в день
              <select
                value={Math.min(selectedDay, trip.dayCount)}
                onChange={(event) => setSelectedDay(Number(event.target.value))}
              >
                {Array.from({ length: trip.dayCount }, (_, index) => (
                  <option key={index + 1} value={index + 1}>День {index + 1}</option>
                ))}
              </select>
            </label>
            <label className="rt-c1-field">
              Объект каталога
              <select value={selectedPlace} onChange={(event) => setSelectedPlace(event.target.value)}>
                <option value="">Выберите объект</option>
                {filteredPlaces.map((place) => {
                  const alreadyAdded = trip.items.some((item) => item.placeId === place.id);
                  return (
                    <option key={place.id} value={place.id} disabled={alreadyAdded}>
                      {place.name}{alreadyAdded ? " · уже в маршруте" : ""}
                    </option>
                  );
                })}
              </select>
            </label>
            <button
              type="button"
              className="rt-c1-button"
              disabled={!selected || trip.items.some((item) => item.placeId === selected.id)}
              onClick={() => selected && onAddPlace(trip.id, selected.id, selectedDay)}
            >
              ＋ Добавить в День {selectedDay}
            </button>
            {filteredPlaces.length === 0 && <p className="rt-c1-muted">По вашему запросу ничего не найдено.</p>}
          </>
        ) : <p>Каталог пока пуст.</p>}
        <p className="rt-c1-hint">
          Используются только синтетические DEMO-объекты. Поиск работает по локальному каталогу; расстояния и время в пути не рассчитываются.
        </p>
      </section>

      <section className="rt-c1-panel">
        <div className="rt-c1-section-head">
          <h2>Дни поездки</h2>
          <button
            type="button"
            className="rt-c1-button is-secondary"
            onClick={() => {
              onAddDay(trip.id);
              setSelectedDay(trip.dayCount + 1);
            }}
          >
            ＋ Добавить день
          </button>
        </div>
        <p className="rt-c1-hint">Порядок объектов можно менять внутри дня, а сами объекты — переносить между днями.</p>
        {Array.from({ length: trip.dayCount }, (_, index) => {
          const dayNumber = index + 1;
          const dayItems = trip.items.filter((item) => item.dayNumber === dayNumber);
          return (
            <section className="rt-c1-day" key={dayNumber}>
              <div className="rt-c1-day-heading">
                <h3>День {dayNumber}</h3>
                <small>{dayItems.length} {dayItems.length === 1 ? "место" : "мест"}</small>
              </div>
              {dayItems.length ? (
                <ul className="rt-c1-list">
                  {dayItems.map((item, itemIndex) => {
                    const placeName = places.find((place) => place.id === item.placeId)?.name ?? "Объект каталога";
                    return (
                      <li className="rt-c1-route-item" key={item.id}>
                        <div>
                          <b>{placeName}</b>
                          <small>Остановка {itemIndex + 1}</small>
                        </div>
                        <div className="rt-c1-route-controls">
                          <button
                            type="button"
                            className="rt-c1-button is-secondary"
                            aria-label={"Переместить выше: " + placeName}
                            disabled={itemIndex === 0}
                            onClick={() => onReorderItem(trip.id, item.id, -1)}
                          >↑</button>
                          <button
                            type="button"
                            className="rt-c1-button is-secondary"
                            aria-label={"Переместить ниже: " + placeName}
                            disabled={itemIndex === dayItems.length - 1}
                            onClick={() => onReorderItem(trip.id, item.id, 1)}
                          >↓</button>
                          {dayNumber > 1 && (
                            <button type="button" className="rt-c1-button is-secondary" onClick={() => onMoveItem(trip.id, item.id, dayNumber - 1)}>
                              ← День {dayNumber - 1}
                            </button>
                          )}
                          {dayNumber < trip.dayCount && (
                            <button type="button" className="rt-c1-button is-secondary" onClick={() => onMoveItem(trip.id, item.id, dayNumber + 1)}>
                              День {dayNumber + 1} →
                            </button>
                          )}
                          <button
                            type="button"
                            className="rt-c1-button is-secondary"
                            aria-label={"Удалить остановку: " + placeName}
                            onClick={() => onRemoveItem(trip.id, item.id)}
                          >Удалить</button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : <p className="rt-c1-muted">На этот день пока ничего не запланировано.</p>}
            </section>
          );
        })}
      </section>
      <Link className="rt-c1-text-link" href={"/account/trips/" + trip.id}>← К деталям поездки</Link>
    </>
  );
}
