import mongoose from 'mongoose';

export const connectDatabase = async (
  uri: string,
  options: mongoose.ConnectOptions = {},
): Promise<void> => {
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 15_000,
    ...options,
  });
};

export const disconnectDatabase = async (): Promise<void> => {
  await mongoose.disconnect();
};
