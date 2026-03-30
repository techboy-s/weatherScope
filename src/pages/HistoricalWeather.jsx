import { useState, useMemo } from 'react';
import { format, subDays, subYears, differenceInDays, parseISO } from 'date-fns';
import { fetchHistoricalWeather, fetchHistoricalAirQuality } from '../services/weatherApi';
import WeatherChart from '../components/WeatherChart';
import LoadingSpinner from '../components/LoadingSpinner';
import { getWindDirection } from '../utils/weatherUtils';
import './HistoricalWeather.css';

/**
 * Convert sunrise/sunset ISO timestamps to IST time strings (fractional hours for chart display)
 */
function toLocalTimeStr(isoStr) {
  if (!isoStr) return null;
  try {
    const d = new Date(isoStr);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  } catch {
    return null;
  }
}

function timeToMinutes(timeStr) {
  if (!timeStr) return null;
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}


export default function HistoricalWeather({ location }) {
  const today = format(new Date(), 'yyyy-MM-dd');
  const twoYearsAgo = format(subYears(new Date(), 2), 'yyyy-MM-dd');
  const oneMonthAgo = format(subDays(new Date(), 30), 'yyyy-MM-dd');

  const [startDate, setStartDate] = useState(oneMonthAgo);
  const [endDate, setEndDate] = useState(format(subDays(new Date(), 1), 'yyyy-MM-dd'));
  const [data, setData] = useState(null);
  const [airData, setAirData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [validationError, setValidationError] = useState(null);

  const dateRangeDays = useMemo(() => {
    try {
      return differenceInDays(parseISO(endDate), parseISO(startDate));
    } catch {
      return 0;
    }
  }, [startDate, endDate]);

  const fetchData = async () => {
    // Validation
    if (!startDate || !endDate) {
      setValidationError('Please select both dates');
      return;
    }
    if (dateRangeDays < 0) {
      setValidationError('End date must be after start date');
      return;
    }
    if (dateRangeDays > 730) {
      setValidationError('Maximum range is 2 years (730 days)');
      return;
    }

    setValidationError(null);
    setLoading(true);
    setError(null);

    try {
      // Start both requests in parallel
      const weatherPromise = fetchHistoricalWeather(location.lat, location.lon, startDate, endDate);
      const airPromise = fetchHistoricalAirQuality(location.lat, location.lon, startDate, endDate);

      // Show weather charts as soon as they're ready (progressive)
      const weatherResult = await weatherPromise;
      setData(weatherResult);
      setLoading(false); // Charts render immediately

      // Air quality fills in progressively
      const airResult = await airPromise;
      setAirData(airResult);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  // Prepare chart data
  const temperatureData = useMemo(() => {
    if (!data?.daily) return [];
    const { daily } = data;
    return (daily.time || []).map((t, i) => ({
      time: format(parseISO(t), 'MMM d'),
      Mean: daily.temperature_2m_mean?.[i],
      Max: daily.temperature_2m_max?.[i],
      Min: daily.temperature_2m_min?.[i],
    }));
  }, [data]);

  const sunCycleData = useMemo(() => {
    if (!data?.daily) return [];
    const { daily } = data;
    return (daily.time || []).map((t, i) => ({
      time: format(parseISO(t), 'MMM d'),
      Sunrise: timeToMinutes(toLocalTimeStr(daily.sunrise?.[i])),
      Sunset: timeToMinutes(toLocalTimeStr(daily.sunset?.[i])),
    }));
  }, [data]);

  const precipData = useMemo(() => {
    if (!data?.daily) return [];
    const { daily } = data;
    return (daily.time || []).map((t, i) => ({
      time: format(parseISO(t), 'MMM d'),
      Precipitation: daily.precipitation_sum?.[i],
    }));
  }, [data]);

  const windData = useMemo(() => {
    if (!data?.daily) return [];
    const { daily } = data;
    return (daily.time || []).map((t, i) => ({
      time: format(parseISO(t), 'MMM d'),
      'Max Wind Speed': daily.wind_speed_10m_max?.[i],
      Direction: getWindDirection(daily.wind_direction_10m_dominant?.[i]),
    }));
  }, [data]);

  const airQualityData = useMemo(() => {
    if (!airData?.hourly) return [];
    const { hourly } = airData;
    // Aggregate hourly to daily averages
    const dailyMap = {};
    (hourly.time || []).forEach((t, i) => {
      const day = t.substring(0, 10);
      if (!dailyMap[day]) {
        dailyMap[day] = { pm10: [], pm25: [] };
      }
      if (hourly.pm10?.[i] != null) dailyMap[day].pm10.push(hourly.pm10[i]);
      if (hourly.pm2_5?.[i] != null) dailyMap[day].pm25.push(hourly.pm2_5[i]);
    });

    return Object.entries(dailyMap).map(([day, vals]) => ({
      time: format(parseISO(day), 'MMM d'),
      PM10: vals.pm10.length ? +(vals.pm10.reduce((a, b) => a + b, 0) / vals.pm10.length).toFixed(1) : null,
      'PM2.5': vals.pm25.length ? +(vals.pm25.reduce((a, b) => a + b, 0) / vals.pm25.length).toFixed(1) : null,
    }));
  }, [airData]);

  return (
    <div className="historical-page fade-in">
      <div className="historical-header">
        <div className="header-info">
          <h2 className="page-title gradient-text">Historical Weather Analysis</h2>
          <p className="page-subtitle">Analyze weather trends over time. Select a date range up to 2 years.</p>
        </div>
      </div>

      {/* Date Range Selector */}
      <div className="date-range-panel glass-card">
        <div className="date-range-inputs">
          <div className="date-field">
            <label htmlFor="hist-start-date" className="field-label">Start Date</label>
            <input
              id="hist-start-date"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              min={twoYearsAgo}
              max={endDate || today}
              className="hist-date-input"
            />
          </div>
          <div className="date-separator">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </div>
          <div className="date-field">
            <label htmlFor="hist-end-date" className="field-label">End Date</label>
            <input
              id="hist-end-date"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              min={startDate || twoYearsAgo}
              max={today}
              className="hist-date-input"
            />
          </div>
          <button
            id="fetch-historical-btn"
            className="fetch-btn"
            onClick={fetchData}
            disabled={loading}
          >
            {loading ? (
              <span className="btn-loading">
                <span className="btn-spinner"></span>
                Loading...
              </span>
            ) : (
              <>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                </svg>
                Analyze
              </>
            )}
          </button>
        </div>

        <div className="date-range-meta">
          <span className="range-badge">
            📅 {dateRangeDays >= 0 ? dateRangeDays : 0} days selected
          </span>
          {dateRangeDays > 365 && (
            <span className="range-badge range-warning">⚠️ Large range - charts may be dense</span>
          )}
        </div>

        {validationError && (
          <div className="validation-error">⚠️ {validationError}</div>
        )}
      </div>

      {/* Quick Range Buttons */}
      <div className="quick-ranges">
        <span className="quick-label">Quick select:</span>
        {[
          { label: '7 days', days: 7 },
          { label: '30 days', days: 30 },
          { label: '90 days', days: 90 },
          { label: '6 months', days: 180 },
          { label: '1 year', days: 365 },
          { label: '2 years', days: 730 },
        ].map(({ label, days }) => (
          <button
            key={days}
            className="quick-btn"
            onClick={() => {
              setStartDate(format(subDays(new Date(), days), 'yyyy-MM-dd'));
              setEndDate(format(subDays(new Date(), 1), 'yyyy-MM-dd'));
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Loading State */}
      {loading && <LoadingSpinner message="Fetching historical data..." />}

      {/* Error State */}
      {error && !loading && (
        <div className="error-state">
          <p>⚠️ {error}</p>
          <button onClick={fetchData}>Retry</button>
        </div>
      )}

      {/* Results */}
      {data && !loading && (
        <div className="historical-results fade-in">
          {/* Temperature */}
          <WeatherChart
            title="🌡️ Temperature: Mean, Max & Min (°C)"
            data={temperatureData}
            dataKeys={['Mean', 'Max', 'Min']}
            type="line"
            unit="°C"
            colors={['#f59e0b', '#ef4444', '#3b82f6']}
            height={350}
          />

          {/* Sun Cycle */}
          <WeatherChart
            title="🌅 Sunrise & Sunset (IST - minutes from midnight)"
            data={sunCycleData}
            dataKeys={['Sunrise', 'Sunset']}
            type="area"
            colors={['#f97316', '#8b5cf6']}
            height={350}
          />

          {/* Precipitation */}
          <WeatherChart
            title="🌧️ Total Precipitation (mm)"
            data={precipData}
            dataKeys={['Precipitation']}
            type="bar"
            unit="mm"
            colors={['#06b6d4']}
            height={300}
          />

          {/* Wind */}
          <WeatherChart
            title="💨 Max Wind Speed (km/h)"
            data={windData}
            dataKeys={['Max Wind Speed']}
            type="area"
            unit="km/h"
            colors={['#10b981']}
            height={300}
          />

          {/* Wind Direction Table */}
          {windData.length > 0 && (
            <div className="wind-direction-panel glass-card">
              <h3 className="chart-title">🧭 Dominant Wind Direction</h3>
              <div className="wind-direction-scroll">
                <div className="wind-chips">
                  {windData.filter((_, i) => i % Math.max(1, Math.floor(windData.length / 30)) === 0).map((d, i) => (
                    <div key={i} className="wind-chip">
                      <span className="wind-date">{d.time}</span>
                      <span className="wind-dir">{d.Direction}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Air Quality */}
          {airQualityData.length > 0 && (
            <WeatherChart
              title="🔬 PM10 & PM2.5 Trends (µg/m³)"
              data={airQualityData}
              dataKeys={['PM10', 'PM2.5']}
              type="line"
              unit="µg/m³"
              colors={['#ef4444', '#f97316']}
              height={350}
            />
          )}
        </div>
      )}

      {/* Empty State */}
      {!data && !loading && !error && (
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <h3>Select a Date Range</h3>
          <p>Choose your desired date range above and click "Analyze" to view historical weather trends.</p>
        </div>
      )}
    </div>
  );
}
