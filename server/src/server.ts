import { createApp } from './app';
import { env } from './config/env';
import { connectDatabase, disconnectDatabase } from './db/connect';

const startServer = async (): Promise<void> => {
  await connectDatabase(env.MONGODB_URI, { dbName: env.DB_NAME });

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(`API listening on http://localhost:${env.PORT}`);
  });

  let isShuttingDown = false;

  const shutdown = (signal: NodeJS.Signals): void => {
    if (isShuttingDown) {
      return;
    }

    isShuttingDown = true;
    console.log(`${signal} received, shutting down`);

    server.close(() => {
      void disconnectDatabase()
        .catch((error: unknown) => {
          console.error('Failed to disconnect from MongoDB', error);
        })
        .finally(() => {
          process.exit(0);
        });
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
};

void startServer().catch((error: unknown) => {
  console.error('Failed to start server', error);
  process.exit(1);
});
