import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';
import { seedDatabase } from './seed/seedData.js';

async function startServer() {
  try {
    await connectDatabase();
    const seedResult = await seedDatabase({ force: false });
    if (seedResult.seeded) {
      console.log('[seed] Initialized MongoDB with Club Connect demo data.');
    }

    const app = createApp();
    app.listen(env.port, () => {
      console.log(`[server] Club Connect API listening on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('[server] Failed to start:', err.message);
    process.exit(1);
  }
}

startServer();
