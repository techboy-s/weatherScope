import { NavLink } from 'react-router-dom';
import LocationSearch from './LocationSearch';
import './Navbar.css';

export default function Navbar({ location, onLocationSelect }) {
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <div className="brand-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              <circle cx="12" cy="12" r="4" />
            </svg>
          </div>
          <div className="brand-text">
            <h1 className="brand-name">WeatherScope</h1>
            {location && (
              <span className="brand-location">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="loc-pin">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                {location.name}
              </span>
            )}
          </div>
        </div>

        <div className="navbar-center">
          <div className="nav-links">
            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="5" />
                <path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
              </svg>
              <span>Current</span>
            </NavLink>
            <NavLink to="/historical" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
              <span>Historical</span>
            </NavLink>
          </div>
        </div>

        <div className="navbar-right">
          <LocationSearch currentLocation={location} onLocationSelect={onLocationSelect} />
        </div>
      </div>
    </nav>
  );
}
