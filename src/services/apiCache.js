/**
 * API Response Cache with TTL + Request Deduplication
 * 
 * - localStorage cache with configurable TTL (default 10 min)
 * - In-flight request deduplication to prevent duplicate network calls
 * - Cache size management to prevent localStorage overflow
 */

const DEFAULT_TTL = 10 * 60 * 1000; // 10 minutes
const CACHE_PREFIX = 'weather_cache_';
const MAX_CACHE_ENTRIES = 50;

// ─── localStorage Cache ──────────────────────────────────────────────

/**
 * Get a cached response if it exists and hasn't expired
 */
export function getCachedResponse(key, ttl = DEFAULT_TTL) {
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!raw) return null;

    const item = JSON.parse(raw);
    if (Date.now() - item.timestamp < ttl) {
      return item.data;
    }

    // Expired — clean up
    localStorage.removeItem(`${CACHE_PREFIX}${key}`);
    return null;
  } catch {
    return null;
  }
}

/**
 * Store a response in localStorage cache
 */
export function setCachedResponse(key, data) {
  try {
    // Evict old entries if approaching limit
    evictOldEntries();

    localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify({
      data,
      timestamp: Date.now(),
    }));
  } catch {
    // localStorage full — clear all weather cache and retry
    clearWeatherCache();
    try {
      localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify({
        data,
        timestamp: Date.now(),
      }));
    } catch {
      // Still can't write — silently ignore
    }
  }
}

/**
 * Remove expired entries and enforce max entry count
 */
function evictOldEntries() {
  try {
    const entries = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(CACHE_PREFIX)) {
        try {
          const item = JSON.parse(localStorage.getItem(k));
          entries.push({ key: k, timestamp: item.timestamp || 0 });
        } catch {
          localStorage.removeItem(k); // corrupted entry
        }
      }
    }

    // Remove expired entries
    const now = Date.now();
    entries.forEach(({ key, timestamp }) => {
      if (now - timestamp > DEFAULT_TTL) {
        localStorage.removeItem(key);
      }
    });

    // If still too many, remove oldest
    if (entries.length > MAX_CACHE_ENTRIES) {
      entries
        .sort((a, b) => a.timestamp - b.timestamp)
        .slice(0, entries.length - MAX_CACHE_ENTRIES)
        .forEach(({ key }) => localStorage.removeItem(key));
    }
  } catch {
    // ignore
  }
}

/**
 * Clear all weather-related cache entries
 */
export function clearWeatherCache() {
  try {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(CACHE_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignore
  }
}

// ─── In-Flight Request Deduplication ─────────────────────────────────

const inflightRequests = new Map();

/**
 * Fetches a URL, deduplicating concurrent requests to the same URL.
 * If a request to the same URL is already in-flight, returns the same promise.
 */
export async function deduplicatedFetch(url, options = {}) {
  if (inflightRequests.has(url)) {
    return inflightRequests.get(url);
  }

  const promise = fetch(url, options)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`API request failed (HTTP ${response.status})`);
      }
      return response.json();
    })
    .finally(() => {
      inflightRequests.delete(url);
    });

  inflightRequests.set(url, promise);
  return promise;
}

// ─── Cache Key Helpers ───────────────────────────────────────────────

/**
 * Build a deterministic cache key from parameters
 */
export function buildCacheKey(prefix, ...args) {
  return `${prefix}_${args.map((a) => String(a)).join('_')}`;
}
