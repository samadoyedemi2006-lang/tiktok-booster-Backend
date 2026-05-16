import { verifyToken } from '../utils/jwt.js';
import { User } from '../models/User.js';
import { ApiError } from './errorHandler.js';

export const requireAuth = async (req, _res, next) => {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) throw new ApiError(401, 'Missing token');
    const payload = verifyToken(token);
    const user = await User.findById(payload.sub);
    if (!user) throw new ApiError(401, 'Invalid token');
    req.user = user;
    next();
  } catch (e) {
    if (e instanceof ApiError) return next(e);
    next(new ApiError(401, 'Unauthorized'));
  }
};
