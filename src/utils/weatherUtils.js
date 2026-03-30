import { format } from 'date-fns';

/**
 * Weather code to description and icon mapping
 */
const WEATHER_CODES = {
  0: { description: 'Clear Sky', icon: '☀️', bg: 'linear-gradient(135deg, #f59e0b, #ef4444)' },
  1: { description: 'Mainly Clear', icon: '🌤️', bg: 'linear-gradient(135deg, #f59e0b, #3b82f6)' },
  2: { description: 'Partly Cloudy', icon: '⛅', bg: 'linear-gradient(135deg, #94a3b8, #3b82f6)' },
  3: { description: 'Overcast', icon: '☁️', bg: 'linear-gradient(135deg, #64748b, #475569)' },
  45: { description: 'Foggy', icon: '🌫️', bg: 'linear-gradient(135deg, #94a3b8, #64748b)' },
  48: { description: 'Rime Fog', icon: '🌫️', bg: 'linear-gradient(135deg, #94a3b8, #64748b)' },
  51: { description: 'Light Drizzle', icon: '🌦️', bg: 'linear-gradient(135deg, #3b82f6, #06b6d4)' },
  53: { description: 'Drizzle', icon: '🌦️', bg: 'linear-gradient(135deg, #3b82f6, #06b6d4)' },
  55: { description: 'Dense Drizzle', icon: '🌧️', bg: 'linear-gradient(135deg, #1e40af, #06b6d4)' },
  61: { description: 'Slight Rain', icon: '🌧️', bg: 'linear-gradient(135deg, #1e40af, #3b82f6)' },
  63: { description: 'Rain', icon: '🌧️', bg: 'linear-gradient(135deg, #1e3a8a, #1e40af)' },
  65: { description: 'Heavy Rain', icon: '🌧️', bg: 'linear-gradient(135deg, #1e3a8a, #312e81)' },
  71: { description: 'Slight Snow', icon: '🌨️', bg: 'linear-gradient(135deg, #e2e8f0, #94a3b8)' },
  73: { description: 'Snow', icon: '❄️', bg: 'linear-gradient(135deg, #cbd5e1, #94a3b8)' },
  75: { description: 'Heavy Snow', icon: '❄️', bg: 'linear-gradient(135deg, #cbd5e1, #64748b)' },
  77: { description: 'Snow Grains', icon: '🌨️', bg: 'linear-gradient(135deg, #e2e8f0, #94a3b8)' },
  80: { description: 'Slight Showers', icon: '🌦️', bg: 'linear-gradient(135deg, #3b82f6, #06b6d4)' },
  81: { description: 'Showers', icon: '🌧️', bg: 'linear-gradient(135deg, #1e40af, #3b82f6)' },
  82: { description: 'Violent Showers', icon: '⛈️', bg: 'linear-gradient(135deg, #1e3a8a, #6d28d9)' },
  85: { description: 'Slight Snow Showers', icon: '🌨️', bg: 'linear-gradient(135deg, #e2e8f0, #94a3b8)' },
  86: { description: 'Snow Showers', icon: '🌨️', bg: 'linear-gradient(135deg, #cbd5e1, #64748b)' },
  95: { description: 'Thunderstorm', icon: '⛈️', bg: 'linear-gradient(135deg, #1e3a8a, #6d28d9)' },
  96: { description: 'Thunderstorm + Hail', icon: '⛈️', bg: 'linear-gradient(135deg, #312e81, #6d28d9)' },
  99: { description: 'Thunderstorm + Heavy Hail', icon: '⛈️', bg: 'linear-gradient(135deg, #312e81, #6d28d9)' },
};

export function getWeatherInfo(code) {
  return WEATHER_CODES[code] || { description: 'Unknown', icon: '🌍', bg: 'var(--gradient-primary)' };
}

/**
 * Format temperature based on unit
 */
export function formatTemp(value, unit = 'C') {
  if (value == null) return '--';
  if (unit === 'F') {
    return `${Math.round(value * 9 / 5 + 32)}°F`;
  }
  return `${Math.round(value)}°C`;
}

/**
 * Convert temp to target unit (numeric)
 */
export function convertTemp(value, unit = 'C') {
  if (value == null) return null;
  if (unit === 'F') return value * 9 / 5 + 32;
  return value;
}

/**
 * Format time string (ISO) to HH:mm
 */
export function formatTime(isoString) {
  if (!isoString) return '--';
  try {
    return format(new Date(isoString), 'HH:mm');
  } catch {
    return '--';
  }
}

/**
 * Format hour from ISO date string
 */
export function formatHour(isoString) {
  if (!isoString) return '';
  try {
    return format(new Date(isoString), 'HH:mm');
  } catch {
    return '';
  }
}

/**
 * Get UV Index level and color
 */
export function getUVLevel(uv) {
  if (uv == null) return { level: 'N/A', color: '#64748b' };
  if (uv <= 2) return { level: 'Low', color: '#10b981' };
  if (uv <= 5) return { level: 'Moderate', color: '#f59e0b' };
  if (uv <= 7) return { level: 'High', color: '#f97316' };
  if (uv <= 10) return { level: 'Very High', color: '#ef4444' };
  return { level: 'Extreme', color: '#7c3aed' };
}

/**
 * Get AQI level description and color
 */
export function getAQILevel(aqi) {
  if (aqi == null) return { level: 'N/A', color: '#64748b' };
  if (aqi <= 20) return { level: 'Good', color: '#10b981' };
  if (aqi <= 40) return { level: 'Fair', color: '#84cc16' };
  if (aqi <= 60) return { level: 'Moderate', color: '#f59e0b' };
  if (aqi <= 80) return { level: 'Poor', color: '#f97316' };
  if (aqi <= 100) return { level: 'Very Poor', color: '#ef4444' };
  return { level: 'Hazardous', color: '#7c3aed' };
}

/**
 * Get wind direction label from degrees
 */
export function getWindDirection(degrees) {
  if (degrees == null) return 'N/A';
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
    'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(degrees / 22.5) % 16;
  return directions[index];
}

/**
 * Format date for display
 */
export function formatDateDisplay(dateStr) {
  if (!dateStr) return '';
  try {
    return format(new Date(dateStr), 'EEE, MMM d, yyyy');
  } catch {
    return dateStr;
  }
}

/**
 * Aggregate hourly air quality to daily values (using current hour or mean)
 */
export function getAirQualitySummary(airQualityData) {
  if (!airQualityData?.hourly) return null;

  const { hourly } = airQualityData;
  const now = new Date();
  const currentHour = now.getHours();

  const getValue = (arr) => {
    if (!arr) return null;
    // Use current hour value, fallback to first non-null
    if (arr[currentHour] != null) return arr[currentHour];
    return arr.find(v => v != null) ?? null;
  };

  const getMean = (arr) => {
    if (!arr) return null;
    const valid = arr.filter(v => v != null);
    if (valid.length === 0) return null;
    return valid.reduce((a, b) => a + b, 0) / valid.length;
  };

  const safeRound = (val) => val != null ? Math.round(val * 10) / 10 : null;

  return {
    aqi: getValue(hourly.european_aqi),
    pm10: safeRound(getMean(hourly.pm10)),
    pm25: safeRound(getMean(hourly.pm2_5)),
    co: safeRound(getMean(hourly.carbon_monoxide)),
    co2: safeRound(getMean(hourly.carbon_dioxide)),
    no2: safeRound(getMean(hourly.nitrogen_dioxide)),
    so2: safeRound(getMean(hourly.sulphur_dioxide)),
  };
}
