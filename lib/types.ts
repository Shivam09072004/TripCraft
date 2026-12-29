export type Stop = {
  id: string;
  name: string;
  type: "attraction" | "food" | "hotel" | "transport" | "other";
  address: string;
  lat: number;
  lng: number;
  duration_min: number;
  cost: number;
  notes: string;
  travel_time_min: number;
  travel_distance_km: number;
};

export type Day = {
  day: number;
  title: string;
  stops: Stop[];
  daily_cost: number;
  total_travel_time_min: number;
};

export type Itinerary = {
  destination: string;
  days: number;
  budget: number;
  currency: string;
  travelers: number;
  days_plan: Day[];
  total_cost: number;
  over_budget: boolean;
  budget_warning: string;
};

export type TripInput = {
  destination: string;
  days: number;
  start_date?: string;
  budget: number;
  currency: string;
  travelers: number;
  interests: string[];
  pace: "relaxed" | "moderate" | "packed";
};
