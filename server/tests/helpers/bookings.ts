import { Types } from 'mongoose';
import { Event } from '../../src/models/Event';
import type { EventCategory } from '../../src/models/Event';
import { signAccessToken } from '../../src/utils/jwt';
import { eventPayload } from './events';
import type { EventPayload } from './events';

export const userId = new Types.ObjectId().toString();
export const otherUserId = new Types.ObjectId().toString();
export const adminId = new Types.ObjectId().toString();

export const userToken = signAccessToken({ sub: userId, role: 'user' });
export const otherUserToken = signAccessToken({ sub: otherUserId, role: 'user' });
export const adminToken = signAccessToken({ sub: adminId, role: 'admin' });

export const userAuth = { Authorization: `Bearer ${userToken}` };
export const otherUserAuth = { Authorization: `Bearer ${otherUserToken}` };
export const adminAuth = { Authorization: `Bearer ${adminToken}` };

export const createStoredEvent = async (overrides: Partial<EventPayload> = {}) => {
  const payload = eventPayload(overrides);

  return Event.create({
    ...payload,
    category: payload.category as EventCategory,
    startsAt: new Date(payload.startsAt),
  });
};
