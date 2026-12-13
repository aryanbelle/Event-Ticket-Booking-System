import mongoose from 'mongoose';

const globalCache = globalThis as typeof globalThis & {
  __stagePassMongooseConnection?: Promise<typeof mongoose>;
};

export const connectDatabase = async (
  uri: string,
  options: mongoose.ConnectOptions = {},
): Promise<void> => {
  mongoose.set('strictQuery', true);

  if (mongoose.connection.readyState === mongoose.ConnectionStates.connected) {
    return;
  }

  if (!globalCache.__stagePassMongooseConnection) {
    globalCache.__stagePassMongooseConnection = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 15_000,
        ...options,
      })
      .catch((error: unknown) => {
        globalCache.__stagePassMongooseConnection = undefined;
        throw error;
      });
  }

  await globalCache.__stagePassMongooseConnection;
};

export const disconnectDatabase = async (): Promise<void> => {
  globalCache.__stagePassMongooseConnection = undefined;
  await mongoose.disconnect();
};
