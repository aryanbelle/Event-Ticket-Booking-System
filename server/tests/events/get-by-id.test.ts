import { Types } from 'mongoose';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { Event } from '../../src/models/Event';
import { eventPayload, pastIso, userAuth } from '../helpers/events';

const app = createApp();
const missingEventId = new Types.ObjectId().toString();

describe('GET /api/events/:id', () => {
  it('requires authentication', async () => {
    await request(app).get(`/api/events/${missingEventId}`).expect(401);
  });

  it('returns an event by id', async () => {
    const payload = eventPayload({ eventCode: 'SP-2048', name: 'Midnight Frequencies' });
    const event = await Event.create({ ...payload, category: 'concert' });

    const response = await request(app).get(`/api/events/${event.id}`).set(userAuth).expect(200);

    expect(response.body).toEqual({
      event: {
        id: event.id,
        eventCode: 'SP-2048',
        name: 'Midnight Frequencies',
        venue: payload.venue,
        category: 'concert',
        startsAt: payload.startsAt,
        ticketPrice: payload.ticketPrice,
        seatsAvailable: payload.seatsAvailable,
      },
    });
  });

  it('returns past events so booking history can link to them', async () => {
    const startsAt = pastIso(2);
    const event = await Event.create({
      ...eventPayload({ eventCode: 'PAST-1', startsAt }),
      category: 'concert',
    });

    const response = await request(app).get(`/api/events/${event.id}`).set(userAuth).expect(200);

    expect(response.body.event).toMatchObject({
      id: event.id,
      eventCode: 'PAST-1',
      startsAt,
    });
  });

  it('returns EVENT_NOT_FOUND for a missing event', async () => {
    const response = await request(app)
      .get(`/api/events/${missingEventId}`)
      .set(userAuth)
      .expect(404);

    expect(response.body).toEqual({
      error: {
        code: 'EVENT_NOT_FOUND',
        message: 'Event not found',
      },
    });
  });

  it('rejects a malformed event id', async () => {
    const response = await request(app).get('/api/events/not-an-id').set(userAuth).expect(400);

    expect(response.body.error.code).toBe('INVALID_EVENT_ID');
  });
});
