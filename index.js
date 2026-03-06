import 'dotenv/config';
import app from './src/app.js';
import { connectDB, disconnectDB } from './src/config/db.js';

const PORT = process.env.PORT || 3002;

async function main() {
  await connectDB();

  const server = app.listen(PORT, () => {
    console.log(`🚀 Transaction Rollback API running on http://localhost:${PORT}`);
    console.log(`📋 API info: http://localhost:${PORT}/`);
  });

  // Graceful shutdown
  process.on('SIGTERM', () => {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  });
}

main().catch((err) => {
  console.error('Startup error:', err);
  disconnectDB();
  process.exit(1);
});
