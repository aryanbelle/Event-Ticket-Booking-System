import { isValidObjectId } from 'mongoose';
import type { QueryFilter } from 'mongoose';
import { Event } from '../../models/Event.js';
import type { EventCategory, EventDocument } from '../../models/Event.js';
import { AppError } from '../../utils/AppError.js';
import { isDuplicateKeyError } from '../../utils/mongoErrors.js';
import type { CreateEventInput, SearchEventsQuery, UpdateEventInput } from './events.schemas.js';

export interface EventResponse {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: string;
  ticketPrice: number;
  seatsAvailable: number;
}

const EVENT_CODE_IN_USE_MESSAGE = 'An event with this code already exists';
const EVENT_NOT_FOUND_MESSAGE = 'Event not found';

const eventCodeInUse = (): AppError =>
  new AppError(409, 'EVENT_CODE_IN_USE', EVENT_CODE_IN_USE_MESSAGE);

const eventNotFound = (): AppError => new AppError(404, 'EVENT_NOT_FOUND', EVENT_NOT_FOUND_MESSAGE);

export const toEventResponse = (event: EventDocument): EventResponse => ({
  id: String(event._id),
  eventCode: event.eventCode,
  name: event.name,
  venue: event.venue,
  category: event.category,
  startsAt: event.startsAt.toISOString(),
  ticketPrice: event.ticketPrice,
  seatsAvailable: event.seatsAvailable,
});

const ensureValidId = (id: string): void => {
  if (!isValidObjectId(id)) {
    throw new AppError(400, 'INVALID_EVENT_ID', 'Invalid event id');
  }
};

const ensureEventCodeAvailable = async (eventCode: string, excludeId?: string): Promise<void> => {
  const existingEvent = await Event.exists({
    eventCode,
    ...(excludeId ? { _id: { $ne: excludeId } } : {}),
  });

  if (existingEvent) {
    throw eventCodeInUse();
  }
};

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const createEvent = async (input: CreateEventInput): Promise<EventResponse> => {
  await ensureEventCodeAvailable(input.eventCode);

  try {
    const event = await Event.create(input);
    return toEventResponse(event);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw eventCodeInUse();
    }

    throw error;
  }
};

export const getEventById = async (id: string): Promise<EventResponse> => {
  ensureValidId(id);

  const event = await Event.findById(id).exec();

  if (!event) {
    throw eventNotFound();
  }

  return toEventResponse(event);
};

export const listUpcomingEvents = async (): Promise<EventResponse[]> => {
  const events = await Event.find({ startsAt: { $gt: new Date() } })
    .sort({ startsAt: 1 })
    .exec();

  return events.map(toEventResponse);
};

export const searchEvents = async (query: SearchEventsQuery): Promise<EventResponse[]> => {
  const now = new Date();
  const startsAt: Record<string, Date> = {};

  if (query.from) {
    startsAt.$gte = query.from > now ? query.from : now;
  } else {
    startsAt.$gt = now;
  }

  if (query.to) {
    startsAt.$lte = query.to;
  }

  const filter: QueryFilter<Event> = { startsAt };

  if (query.name) {
    filter.name = { $regex: escapeRegExp(query.name), $options: 'i' };
  }

  if (query.venue) {
    filter.venue = { $regex: escapeRegExp(query.venue), $options: 'i' };
  }

  if (query.category) {
    filter.category = query.category;
  }

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    const priceFilter: Record<string, number> = {};

    if (query.minPrice !== undefined) {
      priceFilter.$gte = query.minPrice;
    }

    if (query.maxPrice !== undefined) {
      priceFilter.$lte = query.maxPrice;
    }

    filter.ticketPrice = priceFilter;
  }

  const events = await Event.find(filter).sort({ startsAt: 1 }).exec();
  return events.map(toEventResponse);
};

export const updateEvent = async (id: string, input: UpdateEventInput): Promise<EventResponse> => {
  ensureValidId(id);

  const existingEvent = await Event.findById(id).select('_id').exec();

  if (!existingEvent) {
    throw eventNotFound();
  }

  if (input.eventCode) {
    await ensureEventCodeAvailable(input.eventCode, id);
  }

  try {
    const event = await Event.findByIdAndUpdate(id, input, {
      returnDocument: 'after',
      runValidators: true,
    }).exec();

    if (!event) {
      throw eventNotFound();
    }

    return toEventResponse(event);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw eventCodeInUse();
    }

    throw error;
  }
};

export const deleteEvent = async (id: string): Promise<void> => {
  ensureValidId(id);

  const event = await Event.findByIdAndDelete(id).exec();

  if (!event) {
    throw eventNotFound();
  }
};
