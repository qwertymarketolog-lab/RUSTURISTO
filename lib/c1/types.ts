export interface TripItem {
  id: string;
  placeId: string;
  dayLabel: string;
}

export interface DemoTrip {
  id: string;
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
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