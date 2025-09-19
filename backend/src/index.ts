import app from './app.js';
import { connectDatabase, disconnectDatabase } from './db/index.js';

const PORT = Number(process.env.PORT) || 4000;

let server: any;

async function start() {
  try {
    await connectDatabase();
    server = app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();

process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason) => {
    console.error('Unhandled Rejection:', reason);
});

async function shutdown(signal: string) {
  
  console.log(`\n${signal} received, shutting down...`);
  try {
    await disconnectDatabase();
    server?.close?.(() => process.exit(0));
  } catch (err) {
    console.error('Error during shutdown:', err);
    process.exit(1);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

export default server;


