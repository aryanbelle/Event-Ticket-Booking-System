import { Schema, model } from 'mongoose';
import type { HydratedDocument } from 'mongoose';

export const EVENT_CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export interface Event {
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: Date;
  ticketPrice: number;
  seatsAvailable: number;
  createdAt: Date;
  updatedAt: Date;
}

export type EventDocument = HydratedDocument<Event>;

const eventSchema = new Schema<Event>(
  {
    eventCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      minlength: 1,
      maxlength: 40,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 120,
    },
    venue: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 160,
    },
    category: {
      type: String,
      enum: [...EVENT_CATEGORIES],
      required: true,
    },
    startsAt: {
      type: Date,
      required: true,
    },
    ticketPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    seatsAvailable: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Seats available must be a whole number',
      },
    },
  },
  { timestamps: true },
);

eventSchema.index({ startsAt: 1 });
eventSchema.index({ category: 1, startsAt: 1 });

export const Event = model<Event>('Event', eventSchema);
