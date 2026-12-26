const cache = new Map();
const TTL = 60_000;

export const getCached = (key) => {
  const item = cache.get(key);
  if (!item || Date.now() - item.time > TTL) return null;
  return item.value;
};
export const setCached = (key, value) => cache.set(key, { value, time: Date.now() });
export const clearCached = (prefix = '') => {
  for (const key of cache.keys()) if (!prefix || key.startsWith(prefix)) cache.delete(key);
};
