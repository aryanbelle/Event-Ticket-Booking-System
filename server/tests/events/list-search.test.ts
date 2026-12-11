import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app';
import { Event } from '../../src/models/Event';
import { eventPayload, futureIso, pastIso, userAuth } from '../helpers/events';

const app = createApp();

const eventCodes = (response: { body: { events?: Array<{ eventCode: string }> } }): string[] =>
  (response.body.events ?? []).map((event) => event.eventCode);

const seedEvents = async (): Promise<void> => {
  await Event.create([
    {
      ...eventPayload({
        eventCode: 'JAZZ-1',
        name: 'Jazz Night',
        venue: 'Blue Note',
        ticketPrice: 50,
      }),
      category: 'concert',
      startsAt: new Date(futureIso(3)),
    },
    {
      ...eventPayload({
        eventCode: 'TECH-1',
        name: 'Tech Conference',
        venue: 'Convention Center',
        ticketPrice: 200,
      }),
      category: 'conference',
      startsAt: new Date(futureIso(10)),
    },
    {
      ...eventPayload({
        eventCode: 'RUN-1',
        name: 'City Marathon',
        venue: 'Central Park',
        ticketPrice: 25,
      }),
      category: 'sports',
      startsAt: new Date(futureIso(20)),
    },
    {
      ...eventPayload({
        eventCode: 'OLD-1',
        name: 'Old Jazz Night',
        venue: 'Blue Note',
        ticketPrice: 10,
      }),
      category: 'concert',
      startsAt: new Date(pastIso(2)),
    },
  ]);
};

const invalidSearchCases = [
  {
    label: 'an unsupported category',
    query: { category: 'festival' },
    invalidField: 'category',
  },
  {
    label: 'an invalid date',
    query: { from: 'not-a-date' },
    invalidField: 'from',
  },
  {
    label: 'a reversed date range',
    query: { from: futureIso(10), to: futureIso(2) },
    invalidField: 'from',
  },
  {
    label: 'a reversed price range',
    query: { minPrice: 100, maxPrice: 50 },
    invalidField: 'minPrice',
  },
  {
    label: 'a negative price',
    query: { minPrice: -1 },
    invalidField: 'minPrice',
  },
];

describe('GET /api/events', () => {
  it('requires authentication', async () => {
    await request(app).get('/api/events').expect(401);
  });

  it('lists only upcoming events in start order', async () => {
    await seedEvents();

    const response = await request(app).get('/api/events').set(userAuth).expect(200);

    expect(eventCodes(response)).toEqual(['JAZZ-1', 'TECH-1', 'RUN-1']);
  });

  it('returns an empty list when there are no upcoming events', async () => {
    const response = await request(app).get('/api/events').set(userAuth).expect(200);

    expect(response.body).toEqual({ events: [] });
  });
});

describe('GET /api/events/search', () => {
  beforeEach(async () => {
    await seedEvents();
  });

  it('requires authentication', async () => {
    await request(app).get('/api/events/search').query({ name: 'jazz' }).expect(401);
  });

  it('filters by name, case-insensitively and partially, excluding past events', async () => {
    const response = await request(app)
      .get('/api/events/search')
      .set(userAuth)
      .query({ name: 'jazz' })
      .expect(200);

    expect(eventCodes(response)).toEqual(['JAZZ-1']);
  });

  it('filters by venue', async () => {
    const response = await request(app)
      .get('/api/events/search')
      .set(userAuth)
      .query({ venue: 'central' })
      .expect(200);

    expect(eventCodes(response)).toEqual(['RUN-1']);
  });

  it('filters by category case-insensitively', async () => {
    const response = await request(app)
      .get('/api/events/search')
      .set(userAuth)
      .query({ category: 'CONFERENCE' })
      .expect(200);

    expect(eventCodes(response)).toEqual(['TECH-1']);
  });

  it('filters by date range', async () => {
    const response = await request(app)
      .get('/api/events/search')
      .set(userAuth)
      .query({ from: futureIso(5), to: futureIso(15) })
      .expect(200);

    expect(eventCodes(response)).toEqual(['TECH-1']);
  });

  it('filters by price range', async () => {
    const response = await request(app)
      .get('/api/events/search')
      .set(userAuth)
      .query({ minPrice: 30, maxPrice: 100 })
      .expect(200);

    expect(eventCodes(response)).toEqual(['JAZZ-1']);
  });

  it('combines filters', async () => {
    const response = await request(app)
      .get('/api/events/search')
      .set(userAuth)
      .query({ name: 'jazz', category: 'concert', minPrice: 40 })
      .expect(200);

    expect(eventCodes(response)).toEqual(['JAZZ-1']);
  });

  it.each(invalidSearchCases)(
    'rejects $label with VALIDATION_ERROR',
    async ({ query, invalidField }) => {
      const response = await request(app)
        .get('/api/events/search')
        .set(userAuth)
        .query(query)
        .expect(400);

      expect(response.body.error.code).toBe('VALIDATION_ERROR');
      expect(response.body.error.details).toEqual(
        expect.arrayContaining([expect.objectContaining({ path: invalidField })]),
      );
    },
  );
});
