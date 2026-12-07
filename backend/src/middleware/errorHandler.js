import multer from 'multer';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    ok: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      ok: false,
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      ok: false,
      error: err.issues[0]?.message || 'Validation failed.',
      details: err.issues,
    });
  }

  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded file exceeds the maximum allowed size.'
        : err.message;
    return res.status(400).json({ ok: false, error: message });
  }

  if (err?.code === 11000) {
    return res.status(409).json({
      ok: false,
      error: 'A record with that unique value already exists.',
    });
  }

  console.error('[error]', err);
  return res.status(500).json({
    ok: false,
    error: err?.message || 'Internal server error.',
  });
}
