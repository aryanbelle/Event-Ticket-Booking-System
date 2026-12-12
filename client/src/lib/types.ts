export const EVENT_CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];
export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthResult {
  user: User;
  token: string;
}

export interface EventItem {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: string;
  ticketPrice: number;
  seatsAvailable: number;
}

export interface BookingItem {
  id: string;
  event: EventItem | null;
  tickets: number;
  totalPrice: number;
  status: 'confirmed' | 'cancelled';
  bookedAt: string;
  cancelledAt: string | null;
}

export interface BookingStats {
  confirmedBookings: number;
  ticketsSold: number;
}

export interface SearchFilters {
  name?: string;
  venue?: string;
  category?: EventCategory;
  from?: string;
  to?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface EventPayload {
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: string;
  ticketPrice: number;
  seatsAvailable: number;
}

export interface ApiErrorDetail {
  path?: string;
  message: string;
}
