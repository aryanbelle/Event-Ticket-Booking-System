import { Types } from 'mongoose';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { Event } from '../../src/models/Event';
import { adminAuth, createStoredEvent, userAuth } from '../helpers/bookings';

const app = createApp();

const invalidSeatCases = [
  { label: 'missing seats', payload: {}, invalidField: 'seats' },
  { label: 'zero seats', payload: { seats: 0 }, invalidField: 'seats' },
  { label: 'negative seats', payload: { seats: -1 }, invalidField: 'seats' },
  { label: 'fractional seats', payload: { seats: 1.5 }, invalidField: 'seats' },
];

describe('POST /api/events/:id/add-seats', () => {
  it('requires authentication', async () => {
    const event = await createStoredEvent();

    await request(app).post(`/api/events/${event.id}/add-seats`).send({ seats: 5 }).expect(401);
  });

  it('rejects non-admin users', async () => {
    const event = await createStoredEvent();

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set(userAuth)
      .send({ seats: 5 })
      .expect(403);

    expect(response.body.error.code).toBe('FORBIDDEN');
    expect((await Event.findById(event.id))?.seatsAvailable).toBe(event.seatsAvailable);
  });

  it.each(invalidSeatCases)(
    'rejects $label with VALIDATION_ERROR',
    async ({ payload, invalidField }) => {
      const event = await createStoredEvent({ seatsAvailable: 10 });

      const response = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set(adminAuth)
        .send(payload)
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.details).toEqual(
        expect.arrayContaining([expect.objectContaining({ path: invalidField })]),
      );
      expect((await Event.findById(event.id))?.seatsAvailable).toBe(10);
    },
  );

  it('returns EVENT_NOT_FOUND for a missing event', async () => {
    const response = await request(app)
      .post(`/api/events/${new Types.ObjectId().toString()}/add-seats`)
      .set(adminAuth)
      .send({ seats: 5 })
      .expect(404);

    expect(response.body.error.code).toBe('EVENT_NOT_FOUND');
  });

  it('rejects a malformed event id', async () => {
    const response = await request(app)
      .post('/api/events/not-an-id/add-seats')
      .set(adminAuth)
      .send({ seats: 5 })
      .expect(400);

    expect(response.body.error.code).toBe('INVALID_EVENT_ID');
  });

  it('adds seats as an admin', async () => {
    const event = await createStoredEvent({ seatsAvailable: 10 });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set(adminAuth)
      .send({ seats: 5 })
      .expect(200);

    expect(response.body.event).toMatchObject({
      id: event.id,
      eventCode: event.eventCode,
      seatsAvailable: 15,
    });

    const storedEvent = await Event.findById(event.id).exec();
    expect(storedEvent?.seatsAvailable).toBe(15);
  });
});
