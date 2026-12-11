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

export interface DemoNotification {
  id: string;
  title: string;
  message: string;
  read: boolean;
}

export interface DemoPreferences {
  productUpdates: boolean;
  tripReminders: boolean;
  quietMode: boolean;
}