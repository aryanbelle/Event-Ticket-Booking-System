import { Types } from 'mongoose';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { Event } from '../../src/models/Event';
import { adminAuth, eventPayload, futureIso, userAuth } from '../helpers/events';
import type { EventPayload } from '../helpers/events';

const app = createApp();

const createEvent = async (overrides: Partial<EventPayload> = {}) => {
  const payload = eventPayload(overrides);
  const response = await request(app).post('/api/events').set(adminAuth).send(payload).expect(201);

  return { payload, event: response.body.event as { id: string } };
};

const missingEventId = new Types.ObjectId().toString();

describe('PUT /api/events/:id', () => {
  it('requires authentication', async () => {
    await request(app).put(`/api/events/${missingEventId}`).send({ name: 'New' }).expect(401);
  });

  it('rejects non-admin users', async () => {
    const response = await request(app)
      .put(`/api/events/${missingEventId}`)
      .set(userAuth)
      .send({ name: 'New' })
      .expect(403);

    expect(response.body.error.code).toBe('FORBIDDEN');
  });

  it('updates event details', async () => {
    const { event } = await createEvent();
    const startsAt = futureIso(12);

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set(adminAuth)
      .send({ name: 'Updated Name', ticketPrice: 125, startsAt })
      .expect(200);

    expect(response.body.event).toMatchObject({
      id: event.id,
      name: 'Updated Name',
      ticketPrice: 125,
      startsAt,
    });

    const storedEvent = await Event.findById(event.id).exec();
    expect(storedEvent?.name).toBe('Updated Name');
    expect(storedEvent?.ticketPrice).toBe(125);
  });

  it('rejects a duplicate event code regardless of casing', async () => {
    await createEvent({ eventCode: 'EVT-A' });
    const { event } = await createEvent({ eventCode: 'EVT-B' });

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set(adminAuth)
      .send({ eventCode: 'evt-a' })
      .expect(409);

    expect(response.body).toEqual({
      error: {
        code: 'EVENT_CODE_IN_USE',
        message: 'An event with this code already exists',
      },
    });

    const storedEvent = await Event.findById(event.id).exec();
    expect(storedEvent?.eventCode).toBe('EVT-B');
  });

  it('returns EVENT_NOT_FOUND for a missing event', async () => {
    const response = await request(app)
      .put(`/api/events/${missingEventId}`)
      .set(adminAuth)
      .send({ name: 'Updated' })
      .expect(404);

    expect(response.body).toEqual({
      error: {
        code: 'EVENT_NOT_FOUND',
        message: 'Event not found',
      },
    });
  });

  it('rejects a malformed event id', async () => {
    const response = await request(app)
      .put('/api/events/not-an-id')
      .set(adminAuth)
      .send({ name: 'Updated' })
      .expect(400);

    expect(response.body.error.code).toBe('INVALID_EVENT_ID');
  });

  it('rejects an empty update', async () => {
    const { event } = await createEvent();

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set(adminAuth)
      .send({})
      .expect(400);

    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects invalid update values', async () => {
    const { event } = await createEvent();

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set(adminAuth)
      .send({ seatsAvailable: -1 })
      .expect(400);

    expect(response.body.error.code).toBe('VALIDATION_ERROR');
    expect(response.body.error.details).toEqual(
      expect.arrayContaining([expect.objectContaining({ path: 'seatsAvailable' })]),
    );
  });
});

describe('DELETE /api/events/:id', () => {
  it('requires authentication', async () => {
    await request(app).delete(`/api/events/${missingEventId}`).expect(401);
  });

  it('rejects non-admin users', async () => {
    const response = await request(app)
      .delete(`/api/events/${missingEventId}`)
      .set(userAuth)
      .expect(403);

    expect(response.body.error.code).toBe('FORBIDDEN');
  });

  it('deletes an event', async () => {
    const { event } = await createEvent();

    await request(app).delete(`/api/events/${event.id}`).set(adminAuth).expect(204);

    expect(await Event.findById(event.id)).toBeNull();
  });

  it('returns EVENT_NOT_FOUND for a missing event', async () => {
    const response = await request(app)
      .delete(`/api/events/${missingEventId}`)
      .set(adminAuth)
      .expect(404);

    expect(response.body).toEqual({
      error: {
        code: 'EVENT_NOT_FOUND',
        message: 'Event not found',
      },
    });
  });

  it('rejects a malformed event id', async () => {
    const response = await request(app).delete('/api/events/not-an-id').set(adminAuth).expect(400);

    expect(response.body.error.code).toBe('INVALID_EVENT_ID');
  });
});
