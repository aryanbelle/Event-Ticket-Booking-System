import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { connectDatabase, disconnectDatabase } from '../db/connect.js';
import { Event } from '../models/Event.js';
import type { EventCategory } from '../models/Event.js';

interface DemoEvent {
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  daysFromNow: number;
  hour: number;
  ticketPrice: number;
  seatsAvailable: number;
}

const demoEvents: DemoEvent[] = [
  {
    eventCode: 'DEMO-JAZZ-01',
    name: 'Midnight Frequencies',
    venue: 'The Dome, Mumbai',
    category: 'concert',
    daysFromNow: 7,
    hour: 20,
    ticketPrice: 2499,
    seatsAvailable: 180,
  },
  {
    eventCode: 'DEMO-TALK-01',
    name: 'Founders Table',
    venue: 'Jio World Convention Centre',
    category: 'conference',
    daysFromNow: 12,
    hour: 10,
    ticketPrice: 4999,
    seatsAvailable: 120,
  },
  {
    eventCode: 'DEMO-COMEDY-01',
    name: 'Sunday Stand-Up',
    venue: 'The Habitat, Khar',
    category: 'theatre',
    daysFromNow: 3,
    hour: 19,
    ticketPrice: 799,
    seatsAvailable: 60,
  },
  {
    eventCode: 'DEMO-JAZZ-02',
    name: 'Rooftop Jazz Sessions',
    venue: 'antiSOCIAL, Lower Parel',
    category: 'concert',
    daysFromNow: 18,
    hour: 21,
    ticketPrice: 1299,
    seatsAvailable: 80,
  },
  {
    eventCode: 'DEMO-SPORT-01',
    name: 'City Derby',
    venue: 'Wankhede Stadium',
    category: 'sports',
    daysFromNow: 25,
    hour: 18,
    ticketPrice: 899,
    seatsAvailable: 400,
  },
  {
    eventCode: 'DEMO-DESIGN-01',
    name: 'Mumbai Design Week',
    venue: 'NESCO Exhibition Centre',
    category: 'conference',
    daysFromNow: 32,
    hour: 11,
    ticketPrice: 1499,
    seatsAvailable: 250,
  },
  {
    eventCode: 'DEMO-THEATRE-01',
    name: 'Hamlet: After Dark',
    venue: 'NCPA, Nariman Point',
    category: 'theatre',
    daysFromNow: 40,
    hour: 19,
    ticketPrice: 1100,
    seatsAvailable: 150,
  },
];

const useTestDatabase = process.argv.includes('--test');
const force = process.argv.includes('--force');

const startsAtFor = ({ daysFromNow, hour }: DemoEvent): Date => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  date.setHours(hour, 0, 0, 0);
  return date;
};

const run = async (): Promise<void> => {
  if (env.NODE_ENV === 'production' && !force) {
    throw new Error('Refusing to seed demo events in production without --force');
  }

  const uri = useTestDatabase ? (env.MONGODB_URI_TEST ?? env.MONGODB_URI) : env.MONGODB_URI;
  const dbName = useTestDatabase
    ? env.MONGODB_URI_TEST
      ? undefined
      : env.TEST_DB_NAME
    : env.DB_NAME;

  await connectDatabase(uri, dbName ? { dbName } : {});

  if (useTestDatabase && !mongoose.connection.name.endsWith('_test')) {
    throw new Error(`Refusing to seed non-test database "${mongoose.connection.name}"`);
  }

  for (const demo of demoEvents) {
    await Event.findOneAndUpdate(
      { eventCode: demo.eventCode },
      {
        eventCode: demo.eventCode,
        name: demo.name,
        venue: demo.venue,
        category: demo.category,
        startsAt: startsAtFor(demo),
        ticketPrice: demo.ticketPrice,
        seatsAvailable: demo.seatsAvailable,
      },
      {
        upsert: true,
        returnDocument: 'after',
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    ).exec();
  }

  console.log(`Demo events ready: ${demoEvents.length}`);
  demoEvents.forEach((demo) => {
    console.log(
      `- ${demo.eventCode} ${demo.name} / ${startsAtFor(demo).toISOString().slice(0, 10)}`,
    );
  });
  console.log(`Database: ${mongoose.connection.name}`);
};

void run()
  .catch((error: unknown) => {
    console.error('Demo event seed failed', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase().catch(() => undefined);
  });
