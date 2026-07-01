import { getRedis } from '../config/redis.js';
import { ApiError } from '../utils/ApiError.js';

export const createRateLimiter = (maxRequests, windowSeconds, keyPrefix) => {
  return async (req, res, next) => {
    const redis = getRedis();
    if (!redis) return next();

    const identifier = req.user?.userId || req.ip;
    const key = `rate:${keyPrefix}:${identifier}`;
    try {
      const current = await redis.incr(key);
      if (current === 1) await redis.expire(key, windowSeconds);
      if (current > maxRequests) {
        res.set('Retry-After', windowSeconds);
        return next(new ApiError(429, `Too many requests. Max ${maxRequests} per ${windowSeconds}s`));
      }
      res.set('X-RateLimit-Limit', maxRequests);
      res.set('X-RateLimit-Remaining', Math.max(0, maxRequests - current));
      next();
    } catch {
      next();
    }
  };
};

export const loginRateLimiter = createRateLimiter(10, 3600, 'login');
export const aiRateLimiter = createRateLimiter(20, 3600, 'ai');
