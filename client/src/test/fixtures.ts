import type { AuthResult, BookingItem, EventItem, User } from '@/lib/types';

const inDays = (days: number): string =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

export const memberUser: User = {
  id: 'user-1',
  name: 'Aryan Belle',
  email: 'aryan@example.com',
  role: 'user',
};

export const adminUser: User = {
  id: 'admin-1',
  name: 'Admin User',
  email: 'admin@example.com',
  role: 'admin',
};

export const memberAuth: AuthResult = {
  user: memberUser,
  token: 'member-test-token',
};

export const adminAuth: AuthResult = {
  user: adminUser,
  token: 'admin-test-token',
};

export const sampleEvent: EventItem = {
  id: 'event-1',
  eventCode: 'SP-1001',
  name: 'Midnight Frequencies',
  venue: 'The Dome, Mumbai',
  category: 'concert',
  startsAt: inDays(7),
  ticketPrice: 1500,
  seatsAvailable: 120,
};

export const sampleConference: EventItem = {
  id: 'event-2',
  eventCode: 'SP-1002',
  name: 'Future Stack Summit',
  venue: 'Jio World Centre, Mumbai',
  category: 'conference',
  startsAt: inDays(14),
  ticketPrice: 2500,
  seatsAvailable: 8,
};

export const sampleBooking: BookingItem = {
  id: 'booking-abcdef123456',
  event: sampleEvent,
  tickets: 2,
  totalPrice: 3000,
  status: 'confirmed',
  bookedAt: inDays(-1),
  cancelledAt: null,
};

export const sampleCancelledBooking: BookingItem = {
  id: 'booking-cancelled-7890',
  event: sampleConference,
  tickets: 1,
  totalPrice: 2500,
  status: 'cancelled',
  bookedAt: inDays(-3),
  cancelledAt: inDays(-2),
};
