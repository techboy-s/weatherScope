import { useState, useEffect, useMemo } from 'react';
import { format } from 'date-fns';
import { fetchCurrentWeather, fetchAirQuality } from '../services/weatherApi';
import WeatherCard from '../components/WeatherCard';
import WeatherChart from '../components/WeatherChart';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  getWeatherInfo, formatTemp, convertTemp, formatTime,
  getUVLevel, getAQILevel, getAirQualitySummary, formatHour,
  formatDateDisplay
} from '../utils/weatherUtils';
import './CurrentWeather.css';

export default function CurrentWeather({ location }) {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [weatherData, setWeatherData] = useState(null);
  const [airQualityData, setAirQualityData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tempUnit, setTempUnit] = useState('C');

  useEffect(() => {
    if (!location) return;
    let cancelled = false;

    async function loadData() {
      setLoading(true);
      setError(null);

      // Phase 1: Try to show weather data first (progressive loading)
      try {
        const weatherPromise = fetchCurrentWeather(location.lat, location.lon, selectedDate);
        const airPromise = fetchAirQuality(location.lat, location.lon, selectedDate);

        // Show weather as soon as it's ready (don't wait for air quality)
        const weather = await weatherPromise;
        if (!cancelled) {
          setWeatherData(weather);
          setLoading(false); // Hero section renders immediately
        }

        // Air quality fills in progressively
        const airQuality = await airPromise;
        if (!cancelled) {
          setAirQualityData(airQuality);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      }
    }

    loadData();
    return () => { cancelled = true; };
  }, [location, selectedDate]);

  // Prefetch yesterday's data silently (likely next user action)
  useEffect(() => {
    if (!location) return;
    const yesterday = format(
      new Date(new Date(selectedDate).getTime() - 86400000),
      'yyyy-MM-dd'
    );
    // These calls will be cached by apiCache — no duplicate network requests
    fetchCurrentWeather(location.lat, location.lon, yesterday).catch(() => {});
    fetchAirQuality(location.lat, location.lon, yesterday).catch(() => {});
  }, [location, selectedDate]);



  // Prepare hourly chart data
  const hourlyChartData = useMemo(() => {
    if (!weatherData?.hourly) return [];
    const { hourly } = weatherData;
    return (hourly.time || []).map((t, i) => ({
      time: formatHour(t),
      Temperature: convertTemp(hourly.temperature_2m?.[i], tempUnit),
      Humidity: hourly.relative_humidity_2m?.[i],
      Precipitation: hourly.precipitation?.[i],
      Visibility: hourly.visibility?.[i] != null ? hourly.visibility[i] / 1000 : null,
      'Wind Speed': hourly.wind_speed_10m?.[i],
    }));
  }, [weatherData, tempUnit]);

  const airQualityChartData = useMemo(() => {
    if (!airQualityData?.hourly) return [];
    const { hourly } = airQualityData;
    return (hourly.time || []).map((t, i) => ({
      time: formatHour(t),
      PM10: hourly.pm10?.[i],
      'PM2.5': hourly.pm2_5?.[i],
    }));
  }, [airQualityData]);

  const airSummary = useMemo(() => getAirQualitySummary(airQualityData), [airQualityData]);
  const weatherInfo = weatherData?.current ? getWeatherInfo(weatherData.current.weather_code) : null;
  const uvInfo = weatherData?.daily ? getUVLevel(weatherData.daily.uv_index_max?.[0]) : null;
  const aqiInfo = airSummary ? getAQILevel(airSummary.aqi) : null;

  if (loading) return <LoadingSpinner />;
  if (error) return (
    <div className="error-state">
      <p>⚠️ {error}</p>
      <button onClick={() => window.location.reload()}>Retry</button>
    </div>
  );
  if (!weatherData) return null;

  const { current, daily } = weatherData;

  return (
    <div className="current-weather-page fade-in">
      {/* Hero Section */}
      <section className="hero-section" style={{ background: weatherInfo?.bg }}>
        <div className="hero-overlay">
          <div className="hero-content">
            <div className="hero-main">
              <span className="hero-icon">{weatherInfo?.icon}</span>
              <div className="hero-temp">
                <span className="temp-value">{formatTemp(current?.temperature_2m, tempUnit)}</span>
                <span className="temp-feels">Feels like {formatTemp(current?.apparent_temperature, tempUnit)}</span>
              </div>
            </div>
            <div className="hero-info">
              <h2 className="hero-condition">{weatherInfo?.description}</h2>
              <p className="hero-date">{formatDateDisplay(selectedDate)}</p>
              <p className="hero-location">{location?.name}</p>
            </div>
          </div>

          <div className="hero-controls">
            <div className="date-picker-wrapper">
              <label htmlFor="date-picker" className="date-label">Select Date</label>
              <input
                id="date-picker"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                max={format(new Date(), 'yyyy-MM-dd')}
                className="date-input"
              />
            </div>
            <div className="unit-toggle">
              <button
                className={`unit-btn ${tempUnit === 'C' ? 'active' : ''}`}
                onClick={() => setTempUnit('C')}
              >°C</button>
              <button
                className={`unit-btn ${tempUnit === 'F' ? 'active' : ''}`}
                onClick={() => setTempUnit('F')}
              >°F</button>
            </div>
          </div>
        </div>
      </section>

      {/* Weather Cards Grid */}
      <section className="cards-section">
        <h2 className="section-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>
          Temperature
        </h2>
        <div className="cards-grid">
          <WeatherCard
            title="Current" value={formatTemp(current?.temperature_2m, tempUnit)} icon="🌡️"
            gradient="linear-gradient(135deg, #f59e0b, #ef4444)"
          />
          <WeatherCard
            title="Maximum" value={formatTemp(daily?.temperature_2m_max?.[0], tempUnit)} icon="🔺"
            gradient="linear-gradient(135deg, #ef4444, #f97316)"
          />
          <WeatherCard
            title="Minimum" value={formatTemp(daily?.temperature_2m_min?.[0], tempUnit)} icon="🔻"
            gradient="linear-gradient(135deg, #3b82f6, #06b6d4)"
          />
        </div>
      </section>

      <section className="cards-section">
        <h2 className="section-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v6l3 3"/><circle cx="12" cy="12" r="10"/></svg>
          Atmospheric Conditions
        </h2>
        <div className="cards-grid">
          <WeatherCard
            title="Precipitation" value={current?.precipitation ?? '--'}
            unit="mm" icon="🌧️" gradient="var(--gradient-cool)"
          />
          <WeatherCard
            title="Humidity" value={current?.relative_humidity_2m ?? '--'}
            unit="%" icon="💧" gradient="linear-gradient(135deg, #3b82f6, #8b5cf6)"
          />
          <WeatherCard
            title="UV Index" value={uvInfo ? `${weatherData.daily.uv_index_max[0]}` : '--'}
            icon="☀️" gradient={uvInfo ? `linear-gradient(135deg, ${uvInfo.color}, #f59e0b)` : undefined}
            subtitle={uvInfo?.level}
          />
        </div>
      </section>

      <section className="cards-section">
        <h2 className="section-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
          Sun Cycle
        </h2>
        <div className="cards-grid">
          <WeatherCard
            title="Sunrise" value={formatTime(daily?.sunrise?.[0])} icon="🌅"
            gradient="linear-gradient(135deg, #f97316, #f59e0b)"
          />
          <WeatherCard
            title="Sunset" value={formatTime(daily?.sunset?.[0])} icon="🌇"
            gradient="linear-gradient(135deg, #8b5cf6, #ec4899)"
          />
        </div>
      </section>

      <section className="cards-section">
        <h2 className="section-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2"/></svg>
          Wind & Precipitation
        </h2>
        <div className="cards-grid">
          <WeatherCard
            title="Max Wind Speed" value={daily?.wind_speed_10m_max?.[0] ?? '--'}
            unit="km/h" icon="💨" gradient="var(--gradient-nature)"
          />
          <WeatherCard
            title="Precip. Probability" value={daily?.precipitation_probability_max?.[0] ?? '--'}
            unit="%" icon="☔" gradient="var(--gradient-cool)"
          />
        </div>
      </section>

      {/* Air Quality Section */}
      {airSummary && (
        <section className="cards-section">
          <h2 className="section-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="M12 6v6l4 2"/></svg>
            Air Quality
          </h2>
          <div className="cards-grid aqi-grid">
            <WeatherCard
              title="AQI" value={airSummary.aqi ?? '--'} icon="🌬️"
              gradient={aqiInfo ? `linear-gradient(135deg, ${aqiInfo.color}, #64748b)` : undefined}
              subtitle={aqiInfo?.level}
            />
            <WeatherCard title="PM10" value={airSummary.pm10 ?? '--'} unit="µg/m³" icon="🔬" gradient="linear-gradient(135deg, #ef4444, #f97316)" />
            <WeatherCard title="PM2.5" value={airSummary.pm25 ?? '--'} unit="µg/m³" icon="🔬" gradient="linear-gradient(135deg, #f97316, #f59e0b)" />
            <WeatherCard title="CO" value={airSummary.co ?? '--'} unit="µg/m³" icon="🏭" gradient="linear-gradient(135deg, #64748b, #94a3b8)" />
            <WeatherCard title="CO₂" value={airSummary.co2 ?? '--'} unit="ppm" icon="🏭" gradient="linear-gradient(135deg, #475569, #64748b)" />
            <WeatherCard title="NO₂" value={airSummary.no2 ?? '--'} unit="µg/m³" icon="⚗️" gradient="linear-gradient(135deg, #8b5cf6, #a855f7)" />
            <WeatherCard title="SO₂" value={airSummary.so2 ?? '--'} unit="µg/m³" icon="⚗️" gradient="linear-gradient(135deg, #6366f1, #8b5cf6)" />
          </div>
        </section>
      )}

      {/* Hourly Charts */}
      <section className="charts-section">
        <h2 className="section-title">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
          Hourly Forecast
        </h2>

        <WeatherChart
          title={`🌡️ Temperature (°${tempUnit})`}
          data={hourlyChartData}
          dataKeys={['Temperature']}
          type="area"
          unit={`°${tempUnit}`}
          colors={['#f59e0b']}
        />

        <WeatherChart
          title="💧 Relative Humidity (%)"
          data={hourlyChartData}
          dataKeys={['Humidity']}
          type="area"
          unit="%"
          colors={['#3b82f6']}
          yDomain={[0, 100]}
        />

        <WeatherChart
          title="🌧️ Precipitation (mm)"
          data={hourlyChartData}
          dataKeys={['Precipitation']}
          type="bar"
          unit="mm"
          colors={['#06b6d4']}
        />

        <WeatherChart
          title="👁️ Visibility (km)"
          data={hourlyChartData}
          dataKeys={['Visibility']}
          type="line"
          unit="km"
          colors={['#8b5cf6']}
        />

        <WeatherChart
          title="💨 Wind Speed (km/h)"
          data={hourlyChartData}
          dataKeys={['Wind Speed']}
          type="area"
          unit="km/h"
          colors={['#10b981']}
        />

        {airQualityChartData.length > 0 && (
          <WeatherChart
            title="🔬 PM10 & PM2.5 (µg/m³)"
            data={airQualityChartData}
            dataKeys={['PM10', 'PM2.5']}
            type="line"
            unit="µg/m³"
            colors={['#ef4444', '#f97316']}
          />
        )}
      </section>
    </div>
  );
}
