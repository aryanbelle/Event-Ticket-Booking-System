import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { Event } from '../../src/models/Event';
import { adminAuth, eventPayload, userAuth } from '../helpers/events';

const app = createApp();

const invalidEventCases = [
  {
    label: 'a missing name',
    payload: { ...eventPayload(), name: undefined },
    invalidField: 'name',
  },
  {
    label: 'an empty venue',
    payload: { ...eventPayload(), venue: '   ' },
    invalidField: 'venue',
  },
  {
    label: 'an unsupported category',
    payload: { ...eventPayload(), category: 'festival' },
    invalidField: 'category',
  },
  {
    label: 'an invalid start date',
    payload: { ...eventPayload(), startsAt: 'not-a-date' },
    invalidField: 'startsAt',
  },
  {
    label: 'a negative ticket price',
    payload: { ...eventPayload(), ticketPrice: -1 },
    invalidField: 'ticketPrice',
  },
  {
    label: 'a fractional seat count',
    payload: { ...eventPayload(), seatsAvailable: 1.5 },
    invalidField: 'seatsAvailable',
  },
  {
    label: 'a negative seat count',
    payload: { ...eventPayload(), seatsAvailable: -1 },
    invalidField: 'seatsAvailable',
  },
];

describe('POST /api/events', () => {
  it('requires authentication', async () => {
    const response = await request(app).post('/api/events').send(eventPayload()).expect(401);

    expect(response.body.error.code).toBe('UNAUTHENTICATED');
    expect(await Event.countDocuments()).toBe(0);
  });

  it('rejects non-admin users', async () => {
    const response = await request(app)
      .post('/api/events')
      .set(userAuth)
      .send(eventPayload())
      .expect(403);

    expect(response.body).toEqual({
      error: {
        code: 'FORBIDDEN',
        message: 'Admin access required',
      },
    });
    expect(await Event.countDocuments()).toBe(0);
  });

  it('creates an event and returns its public representation', async () => {
    const payload = eventPayload({ eventCode: ' evt-001 ', category: 'CONCERT' });

    const response = await request(app)
      .post('/api/events')
      .set(adminAuth)
      .send(payload)
      .expect(201);

    expect(response.body).toEqual({
      event: {
        id: expect.any(String),
        eventCode: 'EVT-001',
        name: payload.name,
        venue: payload.venue,
        category: 'concert',
        startsAt: payload.startsAt,
        ticketPrice: payload.ticketPrice,
        seatsAvailable: payload.seatsAvailable,
      },
    });

    const storedEvent = await Event.findById(response.body.event.id).exec();
    expect(storedEvent).not.toBeNull();
    expect(storedEvent?.eventCode).toBe('EVT-001');
    expect(storedEvent?.category).toBe('concert');
  });

  it('rejects duplicate event codes regardless of casing', async () => {
    const payload = eventPayload({ eventCode: 'EVT-100' });

    await request(app).post('/api/events').set(adminAuth).send(payload).expect(201);

    const response = await request(app)
      .post('/api/events')
      .set(adminAuth)
      .send({ ...payload, eventCode: 'evt-100' })
      .expect(409);

    expect(response.body).toEqual({
      error: {
        code: 'EVENT_CODE_IN_USE',
        message: 'An event with this code already exists',
      },
    });
    expect(await Event.countDocuments()).toBe(1);
  });

  it.each(invalidEventCases)(
    'rejects $label with VALIDATION_ERROR',
    async ({ payload, invalidField }) => {
      const response = await request(app)
        .post('/api/events')
        .set(adminAuth)
        .send(payload)
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.details).toEqual(
        expect.arrayContaining([expect.objectContaining({ path: invalidField })]),
      );
      expect(await Event.countDocuments()).toBe(0);
    },
  );
});
