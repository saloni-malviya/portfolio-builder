const env = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');
const { autoSeedIfEmpty } = require('./seeds/seedData');

const startServer = async () => {
  try {
    await connectDB();
    await autoSeedIfEmpty();

    const server = app.listen(env.port, () => {
      console.log(`[Server] Running in ${env.nodeEnv} mode on http://localhost:${env.port}`);
    });

    const shutdown = (signal) => {
      console.log(`[Server] ${signal} received, shutting down gracefully...`);
      server.close(() => process.exit(0));
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('[Server] Startup error:', error);
    process.exit(1);
  }
};

startServer();
