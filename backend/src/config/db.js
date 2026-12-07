import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './env.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const cacheDownloadDir = path.resolve(__dirname, '../../node_modules/.cache/mongodb-binaries');

let memoryServer = null;

export async function connectDatabase({ inMemory = env.useInMemoryDb } = {}) {
  let uri = env.mongodbUri;

  if (inMemory) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create({
      binary: {
        version: '7.0.24',
        downloadDir: cacheDownloadDir,
      },
    });
    uri = memoryServer.getUri('club_connect');
    console.log(`[db] Started local in-memory MongoDB at ${uri}`);
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  console.log(`[db] Connected to MongoDB (${inMemory ? 'in-memory' : uri})`);
  return mongoose.connection;
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
