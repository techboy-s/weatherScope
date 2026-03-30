import { useEffect, useState } from 'react';
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, Brush
} from 'recharts';
import './WeatherChart.css';

const CHART_COLORS = {
  temperature: '#f59e0b',
  humidity: '#3b82f6',
  precipitation: '#06b6d4',
  visibility: '#8b5cf6',
  wind: '#10b981',
  pm10: '#ef4444',
  pm25: '#f97316',
};

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip-label">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="chart-tooltip-item" style={{ color: entry.color }}>
          {entry.name}: <strong>{typeof entry.value === 'number' ? entry.value.toFixed(1) : entry.value}</strong>
          {entry.unit ? ` ${entry.unit}` : ''}
        </p>
      ))}
    </div>
  );
}

export default function WeatherChart({
  data,
  title,
  dataKeys,
  type = 'line',
  unit = '',
  colors = [],
  yDomain,
  height = 300,
  showBrush = true,
}) {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1024);

  // Track window resizing for mobile adaptation
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const chartColors = colors.length ? colors : dataKeys.map((_, i) =>
    Object.values(CHART_COLORS)[i % Object.values(CHART_COLORS).length]
  );

  const ChartComponent = type === 'bar' ? BarChart : type === 'area' ? AreaChart : LineChart;
  const DataComponent = type === 'bar' ? Bar : type === 'area' ? Area : Line;

  const isMobile = windowWidth <= 640;
  
  // Mobile adaptation: Set minimum width per data point to prevent dense datasets from becoming illegible
  const minPointWidth = isMobile ? 18 : 12;
  const calculatedMinWidth = data.length * minPointWidth * zoomLevel;
  const chartInnerWidth = calculatedMinWidth > windowWidth ? `${calculatedMinWidth}px` : '100%';

  const handleZoomIn = () => setZoomLevel(prev => Math.min(prev * 1.5, 4));
  const handleZoomOut = () => setZoomLevel(prev => Math.max(prev / 1.5, 1));

  // Determine initial brush range to adapt for dense datasets on load
  const visiblePoints = isMobile ? 14 : Math.min(data.length, 30);
  const startIndex = Math.max(0, data.length - visiblePoints);

  return (
    <div className="weather-chart glass-card fade-in">
      <div className="chart-header">
        <h3 className="chart-title">{title}</h3>
        {/* Zoom Controls */}
        <div className="chart-controls">
          <button className="zoom-btn" onClick={handleZoomOut} disabled={zoomLevel <= 1} title="Zoom Out">
             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
          </button>
          <button className="zoom-btn" onClick={handleZoomIn} disabled={zoomLevel >= 4} title="Zoom In">
             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
          </button>
        </div>
      </div>
      
      <div className="chart-container">
        <div className="chart-inner" style={{ minWidth: chartInnerWidth, transition: 'min-width 0.3s ease' }}>
          <ResponsiveContainer width="100%" height={height}>
          <ChartComponent data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis
              dataKey="time"
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              tickLine={{ stroke: '#334155' }}
              axisLine={{ stroke: '#334155' }}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: '#94a3b8', fontSize: 11 }}
              tickLine={{ stroke: '#334155' }}
              axisLine={{ stroke: '#334155' }}
              domain={yDomain || ['auto', 'auto']}
              unit={unit ? ` ${unit}` : ''}
              width={60}
            />
            <Tooltip content={<CustomTooltip />} />
            {dataKeys.length > 1 && (
              <Legend
                wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }}
              />
            )}
            {dataKeys.map((key, i) => {
              if (type === 'area') {
                return (
                  <Area
                    key={key}
                    type="monotone"
                    dataKey={key}
                    stroke={chartColors[i]}
                    fill={chartColors[i]}
                    fillOpacity={0.15}
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 4, strokeWidth: 2 }}
                    unit={unit}
                  />
                );
              }
              if (type === 'bar') {
                return (
                  <Bar
                    key={key}
                    dataKey={key}
                    fill={chartColors[i]}
                    fillOpacity={0.8}
                    radius={[4, 4, 0, 0]}
                    unit={unit}
                  />
                );
              }
              return (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  stroke={chartColors[i]}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4, strokeWidth: 2 }}
                  unit={unit}
                />
              );
            })}
            {showBrush && data.length > 12 && (
              <Brush
                dataKey="time"
                height={28}
                stroke="#3b82f6"
                fill="rgba(17,24,39,0.9)"
                tickFormatter={() => ''}
                startIndex={startIndex}
              />
            )}
          </ChartComponent>
        </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
