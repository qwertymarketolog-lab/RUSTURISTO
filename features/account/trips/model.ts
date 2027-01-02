export interface TripItem {
  id: string;
  placeId: string;
  dayNumber: number;
}

export interface DemoTrip {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  dayCount: number;
  items: TripItem[];
}

export type NewDemoTrip = Omit<DemoTrip, "id" | "items" | "dayCount">;

export function createDemoTrip(input: NewDemoTrip, id: string): DemoTrip {
  return { ...input, id, dayCount: 1, items: [] };
}

export function addTripPlace(trip: DemoTrip, placeId: string, dayNumber: number, itemId: string): DemoTrip {
  if (!placeId || !itemId || !Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > trip.dayCount) return trip;
  if (trip.items.some((item) => item.placeId === placeId)) return trip;
  return { ...trip, items: [...trip.items, { id: itemId, placeId, dayNumber }] };
}

export function addTripDay(trip: DemoTrip): DemoTrip {
  return { ...trip, dayCount: trip.dayCount + 1 };
}

export function moveTripItem(trip: DemoTrip, itemId: string, dayNumber: number): DemoTrip {
  if (!Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > trip.dayCount) return trip;
  if (!trip.items.some((item) => item.id === itemId)) return trip;
  return { ...trip, items: trip.items.map((item) => item.id === itemId ? { ...item, dayNumber } : item) };
}

export function reorderTripItem(trip: DemoTrip, itemId: string, direction: -1 | 1): DemoTrip {
  const item = trip.items.find((entry) => entry.id === itemId);
  if (!item) return trip;
  const dayItems = trip.items.filter((entry) => entry.dayNumber === item.dayNumber);
  const index = dayItems.findIndex((entry) => entry.id === itemId);
  const target = index + direction;
  if (target < 0 || target >= dayItems.length) return trip;

  const reordered = [...dayItems];
  [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
  let position = 0;
  return {
    ...trip,
    items: trip.items.map((entry) => entry.dayNumber === item.dayNumber ? reordered[position++] : entry),
  };
}

export function removeTripItem(trip: DemoTrip, itemId: string): DemoTrip {
  if (!trip.items.some((item) => item.id === itemId)) return trip;
  return { ...trip, items: trip.items.filter((item) => item.id !== itemId) };
}
