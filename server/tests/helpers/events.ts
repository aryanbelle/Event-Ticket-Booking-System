import { randomUUID } from 'node:crypto';
import { signAccessToken } from '../../src/utils/jwt';

const DAY_MS = 24 * 60 * 60 * 1000;

export const adminToken = signAccessToken({ sub: 'admin-1', role: 'admin' });
export const userToken = signAccessToken({ sub: 'user-1', role: 'user' });

export const adminAuth = { Authorization: `Bearer ${adminToken}` };
export const userAuth = { Authorization: `Bearer ${userToken}` };

export interface EventPayload {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  startsAt: string;
  ticketPrice: number;
  seatsAvailable: number;
}

export const futureIso = (days: number): string =>
  new Date(Date.now() + days * DAY_MS).toISOString();

export const pastIso = (days: number): string => new Date(Date.now() - days * DAY_MS).toISOString();

export const eventPayload = (overrides: Partial<EventPayload> = {}): EventPayload => ({
  eventCode: `EVT-${randomUUID().slice(0, 8)}`,
  name: 'Rock Night',
  venue: 'Grand Arena',
  category: 'concert',
  startsAt: futureIso(7),
  ticketPrice: 99.5,
  seatsAvailable: 100,
  ...overrides,
});
