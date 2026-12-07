import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { seedDatabase } from './seedData.js';

async function run() {
  try {
    await connectDatabase();
    const force = process.argv.includes('--force');
    const result = await seedDatabase({ force });
    console.log('[seed]', result);
  } catch (err) {
    console.error('[seed] Failed:', err);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

run();
