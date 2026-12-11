import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach } from 'vitest';
import { env } from '../src/config/env';
import { Booking } from '../src/models/Booking';
import { Event } from '../src/models/Event';
import { User } from '../src/models/User';

const testUri = env.MONGODB_URI_TEST ?? env.MONGODB_URI;
const testOptions = env.MONGODB_URI_TEST ? {} : { dbName: env.TEST_DB_NAME };

beforeAll(async () => {
  await mongoose.connect(testUri, {
    ...testOptions,
    serverSelectionTimeoutMS: 15_000,
  });

  if (!mongoose.connection.name.endsWith('_test')) {
    await mongoose.disconnect();
    throw new Error(
      `Refusing to run tests against non-test database "${mongoose.connection.name}"`,
    );
  }

  await User.init();
  await Event.init();
  await Booking.init();
});

beforeEach(async () => {
  const database = mongoose.connection.db;

  if (!database) {
    throw new Error('MongoDB connection is not ready');
  }

  const collections = await database.collections();
  await Promise.all(collections.map((collection) => collection.deleteMany({})));
});

afterAll(async () => {
  await mongoose.disconnect();
});
