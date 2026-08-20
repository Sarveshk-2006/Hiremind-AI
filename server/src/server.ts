import { createApp } from './app';
import { env, validateEnv } from './config/env';
import { connectDatabase, disconnectDatabase } from './config/db';
import { logger } from './utils/logger';

const startServer = async (): Promise<void> => {
  validateEnv();

  // Connect to MongoDB
  await connectDatabase();

  const app = createApp();

  const server = app.listen(env.port, () => {
    logger.info(`HireMind AI Backend Server listening on port ${env.port}`);
    logger.info(`Environment: ${env.nodeEnv}`);
    logger.info(`Health Endpoint: http://localhost:${env.port}/api/health`);
  });

  // Global exception safety handlers to keep server alive during transient DB network retries
  process.on('unhandledRejection', (reason) => {
    logger.error(`[UNHANDLED REJECTION] ${reason}`);
  });

  process.on('uncaughtException', (error) => {
    logger.error(`[UNCAUGHT EXCEPTION] ${error.message}`);
  });

  // Graceful Shutdown Handling
  const shutdown = async (signal: string) => {
    logger.info(`Received ${signal}. Gracefully shutting down HireMind AI server...`);
    server.close(async () => {
      await disconnectDatabase();
      logger.info('HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

startServer().catch((error) => {
  logger.error('Failed to launch backend server:', error);
  process.exit(1);
});
