"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Place } from "@/lib/types";

interface FavoritesProps {
  places: Place[];
  favoriteIds: string[];
  onToggleFavorite: (placeId: string) => void;
}

export function Favorites({ places, favoriteIds, onToggleFavorite }: FavoritesProps) {
  const [selectedPlace, setSelectedPlace] = useState(places[0]?.id ?? "");
  const favoritePlaces = useMemo(
    () => places.filter((place) => favoriteIds.includes(place.id)),
    [favoriteIds, places],
  );

  return (
    <>
      <section className="rt-c1-panel">
        <label className="rt-c1-field">
          Добавить объект
          <select value={selectedPlace} onChange={(event) => setSelectedPlace(event.target.value)}>
            <option value="">Выберите объект</option>
            {places.map((place) => (
              <option key={place.id} value={place.id}>{place.name}</option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="rt-c1-button"
          disabled={!selectedPlace}
          onClick={() => selectedPlace && onToggleFavorite(selectedPlace)}
        >
          Добавить в избранное
        </button>
      </section>
      {favoritePlaces.length ? (
        <div className="rt-c1-card-grid">
          {favoritePlaces.map((place) => (
            <article className="rt-c1-panel" key={place.id}>
              <h2>{place.name}</h2>
              <p>{place.description}</p>
              <div className="rt-c1-actions">
                <Link className="rt-c1-text-link" href={"/place/" + place.slug}>Карточка объекта</Link>
                <button
                  type="button"
                  className="rt-c1-button is-secondary"
                  onClick={() => onToggleFavorite(place.id)}
                >
                  Убрать
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rt-c1-empty">
          <span aria-hidden="true">◇</span>
          <h2>Избранное пока пусто</h2>
          <p>Выберите объект из демонстрационного каталога выше или откройте каталог.</p>
          <Link className="rt-c1-button" href="/catalog">Открыть каталог</Link>
        </div>
      )}
    </>
  );
}
