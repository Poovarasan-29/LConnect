import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';

const startServer = async () => {
  if (env.mongoUri) {
    try {
      await connectDatabase();
    } catch (error) {
      console.error(`MongoDB connection failed: ${error.message}`);
      if (env.isProduction) {
        process.exit(1);
      }
      console.warn('Starting server in Phase 1 dev mode without active DB connection.');
    }
  } else {
    console.warn('MONGODB_URI is not set. Copy .env.example to server/.env before Phase 2.');
  }

  const server = app.listen(env.port, () => {
    console.log(`LConnect API listening on http://localhost:${env.port} (${env.nodeEnv})`);
  });

  const gracefulShutdown = async (signal) => {
    console.log(`${signal} received. Closing HTTP server...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
};

startServer();
