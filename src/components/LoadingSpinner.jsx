import './LoadingSpinner.css';

export default function LoadingSpinner({ message = 'Loading weather data...' }) {
  return (
    <div className="loading-container">
      <div className="loading-orb">
        <div className="orb-ring orb-ring-1"></div>
        <div className="orb-ring orb-ring-2"></div>
        <div className="orb-ring orb-ring-3"></div>
        <div className="orb-core">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            <circle cx="12" cy="12" r="4" />
          </svg>
        </div>
      </div>
      <p className="loading-text">{message}</p>
      <div className="loading-dots">
        <span></span><span></span><span></span>
      </div>
    </div>
  );
}
