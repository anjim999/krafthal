const NodeCache = require('node-cache');

// in-memory cache, 5 min default TTL
const cache = new NodeCache({
  stdTTL: parseInt(process.env.CACHE_TTL) || 300,
  checkperiod: 60,
  useClones: false,
});

// middleware to cache GET responses
const cacheMiddleware = (duration) => {
  return (req, res, next) => {
    if (req.method !== 'GET') {
      return next();
    }

    const key = `__cache__${req.originalUrl}`;
    const cachedResponse = cache.get(key);

    if (cachedResponse) {
      console.log(`Cache HIT: ${key}`);
      return res.status(200).json(cachedResponse);
    }

    console.log(`Cache MISS: ${key}`);

    // intercept res.json to store the response before sending
    const originalJson = res.json.bind(res);
    res.json = (body) => {
      cache.set(key, body, duration || parseInt(process.env.CACHE_TTL) || 300);
      return originalJson(body);
    };

    next();
  };
};

// delete cached keys matching a pattern
const invalidateCache = (pattern) => {
  const keys = cache.keys();
  keys.forEach((key) => {
    if (key.includes(pattern)) {
      cache.del(key);
      console.log(`Cache invalidated: ${key}`);
    }
  });
};

module.exports = { cache, cacheMiddleware, invalidateCache };
