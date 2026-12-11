import { z } from 'zod';

export const bookTicketsSchema = z.object({
  tickets: z.coerce
    .number()
    .int('Tickets must be a whole number')
    .min(1, 'At least one ticket is required'),
});

export type BookTicketsInput = z.infer<typeof bookTicketsSchema>;

export const addSeatsSchema = z.object({
  seats: z.coerce
    .number()
    .int('Seats must be a whole number')
    .min(1, 'At least one seat is required'),
});

export type AddSeatsInput = z.infer<typeof addSeatsSchema>;
