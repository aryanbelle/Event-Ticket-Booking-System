import { z } from 'zod';
import { EVENT_CATEGORIES } from '../../models/Event.js';

const eventCodeSchema = z
  .string()
  .trim()
  .min(1, 'Event code is required')
  .max(40, 'Event code must be at most 40 characters')
  .transform((value) => value.toUpperCase());

const categorySchema = z
  .string()
  .trim()
  .transform((value) => value.toLowerCase())
  .pipe(z.enum(EVENT_CATEGORIES));

const eventFields = {
  eventCode: eventCodeSchema,
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(120, 'Name must be at most 120 characters'),
  venue: z
    .string()
    .trim()
    .min(1, 'Venue is required')
    .max(160, 'Venue must be at most 160 characters'),
  category: categorySchema,
  startsAt: z.coerce.date(),
  ticketPrice: z.coerce.number().min(0, 'Ticket price cannot be negative'),
  seatsAvailable: z.coerce
    .number()
    .int('Seats available must be a whole number')
    .min(0, 'Seats available cannot be negative'),
};

export const createEventSchema = z.object(eventFields);

export type CreateEventInput = z.infer<typeof createEventSchema>;

export const updateEventSchema = z
  .object(eventFields)
  .partial()
  .refine((input) => Object.keys(input).length > 0, {
    message: 'At least one field is required',
  });

export type UpdateEventInput = z.infer<typeof updateEventSchema>;

export const searchEventsQuerySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Name must not be empty')
      .max(120, 'Name must be at most 120 characters')
      .optional(),
    venue: z
      .string()
      .trim()
      .min(1, 'Venue must not be empty')
      .max(160, 'Venue must be at most 160 characters')
      .optional(),
    category: categorySchema.optional(),
    from: z.coerce.date().optional(),
    to: z.coerce.date().optional(),
    minPrice: z.coerce.number().min(0, 'Minimum price cannot be negative').optional(),
    maxPrice: z.coerce.number().min(0, 'Maximum price cannot be negative').optional(),
  })
  .refine((query) => !query.from || !query.to || query.from <= query.to, {
    message: 'from must be before or equal to to',
    path: ['from'],
  })
  .refine(
    (query) =>
      query.minPrice === undefined ||
      query.maxPrice === undefined ||
      query.minPrice <= query.maxPrice,
    {
      message: 'minPrice must be less than or equal to maxPrice',
      path: ['minPrice'],
    },
  );

export type SearchEventsQuery = z.infer<typeof searchEventsQuerySchema>;
