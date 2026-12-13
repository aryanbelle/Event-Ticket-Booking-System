import type { RequestHandler } from 'express';
import {
  createEvent,
  deleteEvent,
  getEventById,
  listUpcomingEvents,
  searchEvents,
  updateEvent,
} from './events.service.js';
import type { CreateEventInput, SearchEventsQuery, UpdateEventInput } from './events.schemas.js';

export const create: RequestHandler<Record<string, never>, unknown, CreateEventInput> = async (
  req,
  res,
) => {
  const event = await createEvent(req.body);
  res.status(201).json({ event });
};

export const list: RequestHandler = async (_req, res) => {
  const events = await listUpcomingEvents();
  res.status(200).json({ events });
};

export const search: RequestHandler = async (_req, res) => {
  const query = res.locals.query as SearchEventsQuery;
  const events = await searchEvents(query);
  res.status(200).json({ events });
};

export const getOne: RequestHandler<{ id: string }> = async (req, res) => {
  const event = await getEventById(req.params.id);
  res.status(200).json({ event });
};

export const update: RequestHandler<{ id: string }, unknown, UpdateEventInput> = async (
  req,
  res,
) => {
  const event = await updateEvent(req.params.id, req.body);
  res.status(200).json({ event });
};

export const remove: RequestHandler<{ id: string }> = async (req, res) => {
  await deleteEvent(req.params.id);
  res.status(204).send();
};
