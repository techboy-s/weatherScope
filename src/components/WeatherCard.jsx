import './WeatherCard.css';

export default function WeatherCard({ title, value, unit, icon, gradient, subtitle }) {
  return (
    <div className="weather-card glass-card" style={gradient ? { '--card-gradient': gradient } : {}}>
      <div className="weather-card-header">
        <span className="weather-card-icon">{icon}</span>
        <span className="weather-card-title">{title}</span>
      </div>
      <div className="weather-card-value">
        {value}
        {unit && <span className="weather-card-unit">{unit}</span>}
      </div>
      {subtitle && <div className="weather-card-subtitle">{subtitle}</div>}
    </div>
  );
}
