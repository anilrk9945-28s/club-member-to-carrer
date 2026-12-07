import { User } from '../models/User.js';
import { verifyToken } from '../utils/jwt.js';
import { AppError } from '../utils/AppError.js';

function extractBearerToken(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

export async function authenticate(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      return next(new AppError(401, 'Authentication required. Please sign in.'));
    }

    let payload;
    try {
      payload = verifyToken(token);
    } catch {
      return next(new AppError(401, 'Invalid or expired authentication token.'));
    }

    const user = await User.findOne({ id: payload.sub });
    if (!user) {
      return next(new AppError(401, 'User account associated with token no longer exists.'));
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

export async function optionalAuthenticate(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) return next();

    try {
      const payload = verifyToken(token);
      const user = await User.findOne({ id: payload.sub });
      if (user) req.user = user;
    } catch {
      // Ignore invalid optional tokens
    }
    next();
  } catch (err) {
    next(err);
  }
}

export function requireRoles(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError(401, 'Authentication required.'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          403,
          `Access denied. This action requires one of roles: ${allowedRoles.join(', ')}.`
        )
      );
    }
    next();
  };
}
