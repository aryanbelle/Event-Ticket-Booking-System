import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { connectDatabase, disconnectDatabase } from '../db/connect.js';

const useTestDatabase = process.argv.includes('--test');

const run = async (): Promise<void> => {
  const uri = useTestDatabase ? (env.MONGODB_URI_TEST ?? env.MONGODB_URI) : env.MONGODB_URI;
  const dbName = useTestDatabase
    ? env.MONGODB_URI_TEST
      ? undefined
      : env.TEST_DB_NAME
    : env.DB_NAME;

  await connectDatabase(uri, dbName ? { dbName } : {});

  if (useTestDatabase && !mongoose.connection.name.endsWith('_test')) {
    throw new Error(
      `Refusing to use non-test database "${mongoose.connection.name}" for a test ping`,
    );
  }

  const database = mongoose.connection.db;

  if (!database) {
    throw new Error('MongoDB connection did not expose a database handle');
  }

  await database.admin().ping();
  console.log(`MongoDB connection OK (database: ${mongoose.connection.name})`);
  await disconnectDatabase();
};

void run().catch(async (error: unknown) => {
  console.error('MongoDB connection failed', error);
  await disconnectDatabase().catch(() => undefined);
  process.exit(1);
});
