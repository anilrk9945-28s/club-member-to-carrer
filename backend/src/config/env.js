import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(backendRoot, '.env') });

const useMemoryFlag =
  process.argv.includes('--in-memory') || process.env.USE_IN_MEMORY_DB === 'true';

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/club_connect',
  useInMemoryDb: useMemoryFlag,
  jwtSecret: process.env.JWT_SECRET || 'club_connect_dev_secret_change_me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',
  maxFileSizeBytes: Number(process.env.MAX_FILE_SIZE_MB || 25) * 1024 * 1024,
  uploadsDir: path.join(backendRoot, 'uploads'),
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || 'Club Connect <no-reply@clubconnect.local>',
  },
};
