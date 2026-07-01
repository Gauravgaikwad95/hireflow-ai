import { getRedis } from '../config/redis.js';

export const cache = (ttlSeconds) => async (req, res, next) => {
  const redis = getRedis();
  if (!redis) return next();

  const key = `cache:${req.originalUrl}:${req.user?.userId || 'public'}`;
  try {
    const cached = await redis.get(key);
    if (cached) {
      return res.json(JSON.parse(cached));
    }
    const originalJson = res.json.bind(res);
    res.json = (data) => {
      redis.setex(key, ttlSeconds, JSON.stringify(data)).catch(() => {});
      return originalJson(data);
    };
    next();
  } catch {
    next();
  }
};

export const invalidateCache = async (pattern) => {
  const redis = getRedis();
  if (!redis) return;
  try {
    const keys = await redis.keys(`cache:*${pattern}*`);
    if (keys.length) await redis.del(...keys);
  } catch {}
};
