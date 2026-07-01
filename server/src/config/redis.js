import Redis from 'ioredis';

let redisClient = null;

const connectRedis = () => {
  if (!process.env.REDIS_URL) {
    console.warn('⚠️  REDIS_URL not set — caching disabled');
    return null;
  }
  try {
    redisClient = new Redis(process.env.REDIS_URL, {
      maxRetriesPerRequest: 3,
      lazyConnect: true,
    });
    redisClient.on('connect', () => console.log('✅ Redis connected'));
    redisClient.on('error', (err) => console.warn('⚠️  Redis error:', err.message));
    return redisClient;
  } catch {
    console.warn('⚠️  Redis init failed — caching disabled');
    return null;
  }
};

export const getRedis = () => redisClient;
export default connectRedis;
