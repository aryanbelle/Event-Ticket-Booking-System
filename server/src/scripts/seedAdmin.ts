import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { z } from 'zod';
import { env } from '../config/env.js';
import { connectDatabase, disconnectDatabase } from '../db/connect.js';
import { User } from '../models/User.js';

const seedEnvSchema = z.object({
  ADMIN_NAME: z.string().trim().min(2).max(80).default('StagePass Admin'),
  ADMIN_EMAIL: z.string().trim().toLowerCase().email(),
  ADMIN_PASSWORD: z.string().min(8).max(72),
});

const useTestDatabase = process.argv.includes('--test');
const force = process.argv.includes('--force');

const run = async (): Promise<void> => {
  if (env.NODE_ENV === 'production' && !force) {
    throw new Error('Refusing to seed an admin in production without --force');
  }

  const parsed = seedEnvSchema.safeParse(process.env);

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'environment'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid admin seed configuration: ${issues}`);
  }

  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = parsed.data;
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

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, env.BCRYPT_ROUNDS);
  const existingUser = await User.findOne({ email: ADMIN_EMAIL }).exec();

  if (existingUser) {
    existingUser.name = ADMIN_NAME;
    existingUser.role = 'admin';
    existingUser.passwordHash = passwordHash;
    await existingUser.save();
    console.log(`Admin account updated: ${ADMIN_EMAIL}`);
  } else {
    await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      passwordHash,
      role: 'admin',
    });
    console.log(`Admin account created: ${ADMIN_EMAIL}`);
  }

  console.log(`Database: ${mongoose.connection.name}`);
  console.log('Password: value from ADMIN_PASSWORD (not printed)');
};

void run()
  .catch((error: unknown) => {
    console.error('Admin seed failed', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase().catch(() => undefined);
  });
