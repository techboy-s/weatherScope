import {
  getCachedResponse, setCachedResponse,
  deduplicatedFetch, buildCacheKey,
} from './apiCache';

const BASE_URL = 'https://api.open-meteo.com/v1';
const AIR_QUALITY_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const ARCHIVE_URL = 'https://archive-api.open-meteo.com/v1/archive';
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1';

// Cache TTLs (milliseconds)
const WEATHER_TTL = 10 * 60 * 1000;   // 10 min for current/forecast data
const HISTORICAL_TTL = 60 * 60 * 1000; // 1 hour for historical (rarely changes)
const GEOCODING_TTL = 30 * 60 * 1000;  // 30 min for geocoding/search

/**
 * Generic cached + deduplicated fetch helper
 */
async function cachedFetch(cacheKey, url, ttl = WEATHER_TTL) {
  // 1. Check localStorage cache
  const cached = getCachedResponse(cacheKey, ttl);
  if (cached) {
    return cached;
  }

  // 2. Deduplicated network fetch
  const data = await deduplicatedFetch(url);

  // 3. Store in cache
  setCachedResponse(cacheKey, data);
  return data;
}

/**
 * Fetch current weather + daily + hourly data for a given date
 */
export async function fetchCurrentWeather(lat, lon, date) {
  const cacheKey = buildCacheKey('current', lat, lon, date);

  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: [
      'temperature_2m', 'relative_humidity_2m', 'precipitation',
      'wind_speed_10m', 'weather_code', 'apparent_temperature',
      'uv_index', 'is_day'
    ].join(','),
    daily: [
      'temperature_2m_max', 'temperature_2m_min', 'sunrise', 'sunset',
      'precipitation_sum', 'precipitation_probability_max',
      'wind_speed_10m_max', 'uv_index_max',
      'weather_code'
    ].join(','),
    hourly: [
      'temperature_2m', 'relative_humidity_2m', 'precipitation',
      'visibility', 'wind_speed_10m'
    ].join(','),
    timezone: 'auto',
    start_date: date,
    end_date: date,
  });

  return cachedFetch(cacheKey, `${BASE_URL}/forecast?${params}`, WEATHER_TTL);
}

/**
 * Fetch air quality data for a given date
 */
export async function fetchAirQuality(lat, lon, date) {
  const cacheKey = buildCacheKey('airquality', lat, lon, date);

  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    hourly: [
      'pm10', 'pm2_5', 'carbon_monoxide', 'carbon_dioxide',
      'nitrogen_dioxide', 'sulphur_dioxide',
      'european_aqi'
    ].join(','),
    timezone: 'auto',
    start_date: date,
    end_date: date,
  });

  return cachedFetch(cacheKey, `${AIR_QUALITY_URL}?${params}`, WEATHER_TTL);
}

/**
 * Fetch historical weather data for a date range
 */
export async function fetchHistoricalWeather(lat, lon, startDate, endDate) {
  const cacheKey = buildCacheKey('historical', lat, lon, startDate, endDate);

  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    daily: [
      'temperature_2m_max', 'temperature_2m_min', 'temperature_2m_mean',
      'sunrise', 'sunset',
      'precipitation_sum',
      'wind_speed_10m_max', 'wind_direction_10m_dominant'
    ].join(','),
    timezone: 'auto',
    start_date: startDate,
    end_date: endDate,
  });

  return cachedFetch(cacheKey, `${ARCHIVE_URL}?${params}`, HISTORICAL_TTL);
}

/**
 * Fetch historical air quality data
 */
export async function fetchHistoricalAirQuality(lat, lon, startDate, endDate) {
  const cacheKey = buildCacheKey('hist_air', lat, lon, startDate, endDate);

  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    hourly: ['pm10', 'pm2_5'].join(','),
    timezone: 'auto',
    start_date: startDate,
    end_date: endDate,
  });

  return cachedFetch(cacheKey, `${AIR_QUALITY_URL}?${params}`, HISTORICAL_TTL);
}

/**
 * Reverse geocode coordinates to location name using Nominatim (OpenStreetMap)
 */
export async function reverseGeocode(lat, lon) {
  const cacheKey = buildCacheKey('geocode', lat, lon);

  // Check cache first
  const cached = getCachedResponse(cacheKey, GEOCODING_TTL);
  if (cached !== null) return cached;

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&zoom=10&addressdetails=1`;
    const response = await fetch(url, { headers: { 'Accept-Language': 'en' } });
    if (!response.ok) return null;
    const data = await response.json();
    if (!data || data.error) return null;
    
    const addr = data.address || {};
    const name = addr.city || addr.town || addr.village || addr.county || addr.state || addr.country || null;
    
    // Cache the result (even null to avoid repeated failed lookups)
    setCachedResponse(cacheKey, name);
    return name;
  } catch {
    return null;
  }
}

/**
 * Search locations by name
 */
export async function searchLocations(query) {
  if (!query || query.length < 2) return [];
  const cacheKey = buildCacheKey('search', query.toLowerCase().trim());

  const cached = getCachedResponse(cacheKey, GEOCODING_TTL);
  if (cached) return cached;

  const params = new URLSearchParams({
    name: query,
    count: 8,
    language: 'en',
    format: 'json',
  });

  try {
    const data = await deduplicatedFetch(`${GEOCODING_URL}/search?${params}`);
    const results = data.results || [];
    setCachedResponse(cacheKey, results);
    return results;
  } catch {
    return [];
  }
}
