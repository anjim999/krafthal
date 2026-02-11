const { Redis } = require('@upstash/redis');

// connect to upstash redis (serverless, no local redis needed)
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

// caches GET responses in redis for the given TTL (in seconds)
const redisCache = (ttl = 300) => {
  return async (req, res, next) => {
    if (req.method !== 'GET') return next();

    const key = `cache:${req.originalUrl}`;

    try {
      const cached = await redis.get(key);

      if (cached) {
        console.log(`Cache hit: ${key}`);
        return res.status(200).json(cached);
      }

      console.log(`Cache miss: ${key}`);

      // intercept res.json to save the response before sending it
      const originalJson = res.json.bind(res);
      res.json = async (body) => {
        await redis.setex(key, ttl, JSON.stringify(body));
        return originalJson(body);
      };

      next();
    } catch (error) {
      console.error('Redis error:', error.message);
      next(); // if redis is down, just skip caching
    }
  };
};

// clears all cached keys that match a pattern
const invalidateRedisCache = async (pattern) => {
  try {
    let cursor = 0;
    do {
      const result = await redis.scan(cursor, { match: `cache:*${pattern}*`, count: 100 });
      cursor = result[0];
      const keys = result[1];

      if (keys.length > 0) {
        await redis.del(...keys);
        console.log(`Cache cleared: ${keys.length} keys matching "${pattern}"`);
      }
    } while (cursor !== 0);
  } catch (error) {
    console.error('Redis invalidation error:', error.message);
  }
};

module.exports = { redis, redisCache, invalidateRedisCache };
