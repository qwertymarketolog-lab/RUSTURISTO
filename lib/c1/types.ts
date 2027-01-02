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