import crypto from 'crypto';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

fs.mkdirSync(env.uploadsDir, { recursive: true });

const ALLOWED_MIMES = new Set([
  // Certificates
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  // Videos
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-msvideo',
  // Audio
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/mp4',
  'audio/x-m4a',
  'audio/ogg',
  'audio/aac',
]);

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    cb(null, env.uploadsDir);
  },
  filename(_req, file, cb) {
    const ext = path.extname(file.originalname || '').toLowerCase().slice(0, 12);
    const safeExt = /^[a-z0-9.]+$/.test(ext) ? ext : '';
    cb(null, `${Date.now()}-${crypto.randomUUID()}${safeExt}`);
  },
});

function fileFilter(_req, file, cb) {
  if (!ALLOWED_MIMES.has(file.mimetype)) {
    return cb(
      new AppError(
        400,
        `Unsupported file type (${file.mimetype}). Upload PDF, image, MP4/video, or MP3/WAV/M4A audio.`
      )
    );
  }
  cb(null, true);
}

export const uploadProofMiddleware = multer({
  storage,
  fileFilter,
  limits: { fileSize: env.maxFileSizeBytes },
});

export const uploadAvatarMiddleware = multer({
  storage,
  fileFilter(_req, file, cb) {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new AppError(400, 'Profile photo must be an image file.'));
    }
    cb(null, true);
  },
  limits: { fileSize: 5 * 1024 * 1024 },
});
