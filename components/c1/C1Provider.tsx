"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { DemoNotification, DemoPreferences, DemoTrip } from "@/lib/c1/types";

interface C1ContextValue {
  trips: DemoTrip[];
  favorites: string[];
  notifications: DemoNotification[];
  preferences: DemoPreferences;
  deletionRequested: boolean;
  createTrip: (input: Omit<DemoTrip, "id" | "items">) => string;
  toggleFavorite: (placeId: string) => void;
  addPlaceToTrip: (tripId: string, placeId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updatePreference: (key: keyof DemoPreferences, value: boolean) => void;
  requestDemoDeletion: () => void;
}

const C1Context = createContext<C1ContextValue | null>(null);

const initialNotifications: DemoNotification[] = [
  { id: "notice-demo-1", title: "Добро пожаловать в демо-кабинет", message: "Это пример уведомления. Реальная отправка сообщений не подключена.", read: false },
  { id: "notice-demo-2", title: "Планирование поездки", message: "Создайте демонстрационную поездку и добавьте в неё объекты каталога.", read: false },
];

export function C1Provider({ children }: { children: ReactNode }) {
  const [trips, setTrips] = useState<DemoTrip[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [notifications, setNotifications] = useState(initialNotifications);
  const [preferences, setPreferences] = useState<DemoPreferences>({ productUpdates: true, tripReminders: true, quietMode: false });
  const [deletionRequested, setDeletionRequested] = useState(false);

  const createTrip = useCallback((input: Omit<DemoTrip, "id" | "items">) => {
    const id = "demo-trip-" + Date.now().toString(36);
    setTrips((current) => [...current, { ...input, id, items: [] }]);
    return id;
  }, []);

  const toggleFavorite = useCallback((placeId: string) => {
    setFavorites((current) => current.includes(placeId) ? current.filter((id) => id !== placeId) : [...current, placeId]);
  }, []);

  const addPlaceToTrip = useCallback((tripId: string, placeId: string) => {
    setTrips((current) => current.map((trip) => trip.id !== tripId || trip.items.some((item) => item.placeId === placeId) ? trip : { ...trip, items: [...trip.items, { id: "item-" + Date.now().toString(36), placeId, dayLabel: "День 1" }] }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((current) => current.map((item) => item.id === id ? { ...item, read: true } : item));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((current) => current.map((item) => ({ ...item, read: true })));
  }, []);

  const updatePreference = useCallback((key: keyof DemoPreferences, value: boolean) => {
    setPreferences((current) => ({ ...current, [key]: value }));
  }, []);

  const requestDemoDeletion = useCallback(() => setDeletionRequested(true), []);

  const value = useMemo(() => ({ trips, favorites, notifications, preferences, deletionRequested, createTrip, toggleFavorite, addPlaceToTrip, markNotificationRead, markAllNotificationsRead, updatePreference, requestDemoDeletion }), [trips, favorites, notifications, preferences, deletionRequested, createTrip, toggleFavorite, addPlaceToTrip, markNotificationRead, markAllNotificationsRead, updatePreference, requestDemoDeletion]);

  return <C1Context.Provider value={value}>{children}</C1Context.Provider>;
}

export function useC1() {
  const value = useContext(C1Context);
  if (!value) throw new Error("useC1 must be used inside C1Provider");
  return value;
}