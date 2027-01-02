"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { DemoNotification, DemoPreferences } from "@/lib/c1/types";
import {
  addTripDay as addTripDayModel,
  addTripPlace,
  createDemoTrip,
  moveTripItem as moveTripItemModel,
  removeTripItem as removeTripItemModel,
  reorderTripItem as reorderTripItemModel,
  type DemoTrip,
} from "@/features/account/trips/model";

interface C1ContextValue {
  trips: DemoTrip[];
  favorites: string[];
  notifications: DemoNotification[];
  preferences: DemoPreferences;
  deletionRequested: boolean;
  createTrip: (input: Omit<DemoTrip, "id" | "items" | "dayCount">) => string;
  toggleFavorite: (placeId: string) => void;
  addPlaceToTrip: (tripId: string, placeId: string, dayNumber: number) => void;
  addTripDay: (tripId: string) => void;
  moveTripItem: (tripId: string, itemId: string, dayNumber: number) => void;
  removeTripItem: (tripId: string, itemId: string) => void;
  reorderTripItem: (tripId: string, itemId: string, direction: -1 | 1) => void;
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

  const createTrip = useCallback((input: Omit<DemoTrip, "id" | "items" | "dayCount">) => {
    const id = "demo-trip-" + Date.now().toString(36);
    setTrips((current) => [...current, createDemoTrip(input, id)]);
    return id;
  }, []);

  const toggleFavorite = useCallback((placeId: string) => {
    setFavorites((current) => current.includes(placeId) ? current.filter((id) => id !== placeId) : [...current, placeId]);
  }, []);

  const addPlaceToTrip = useCallback((tripId: string, placeId: string, dayNumber: number) => {
    setTrips((current) => current.map((trip) => trip.id === tripId
      ? addTripPlace(trip, placeId, dayNumber, "item-" + Date.now().toString(36))
      : trip));
  }, []);

  const addTripDay = useCallback((tripId: string) => {
    setTrips((current) => current.map((trip) => trip.id === tripId ? addTripDayModel(trip) : trip));
  }, []);

  const moveTripItem = useCallback((tripId: string, itemId: string, dayNumber: number) => {
    setTrips((current) => current.map((trip) => trip.id === tripId ? moveTripItemModel(trip, itemId, dayNumber) : trip));
  }, []);

  const reorderTripItem = useCallback((tripId: string, itemId: string, direction: -1 | 1) => {
    setTrips((current) => current.map((trip) => trip.id === tripId ? reorderTripItemModel(trip, itemId, direction) : trip));
  }, []);

  const removeTripItem = useCallback((tripId: string, itemId: string) => {
    setTrips((current) => current.map((trip) => trip.id === tripId ? removeTripItemModel(trip, itemId) : trip));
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

  const value = useMemo(() => ({ trips, favorites, notifications, preferences, deletionRequested, createTrip, toggleFavorite, addPlaceToTrip, addTripDay, moveTripItem, removeTripItem, reorderTripItem, markNotificationRead, markAllNotificationsRead, updatePreference, requestDemoDeletion }), [trips, favorites, notifications, preferences, deletionRequested, createTrip, toggleFavorite, addPlaceToTrip, addTripDay, moveTripItem, removeTripItem, reorderTripItem, markNotificationRead, markAllNotificationsRead, updatePreference, requestDemoDeletion]);

  return <C1Context.Provider value={value}>{children}</C1Context.Provider>;
}

export function useC1() {
  const value = useContext(C1Context);
  if (!value) throw new Error("useC1 must be used inside C1Provider");
  return value;
}