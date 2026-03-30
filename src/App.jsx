import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useGeolocation } from './hooks/useGeolocation';
import Navbar from './components/Navbar';
import CurrentWeather from './pages/CurrentWeather';
import HistoricalWeather from './pages/HistoricalWeather';
import LoadingSpinner from './components/LoadingSpinner';
import './App.css';

function App() {
  const { location, error, loading, updateLocation } = useGeolocation();

  if (loading) {
    return <LoadingSpinner message="Detecting your location..." />;
  }

  return (
    <BrowserRouter>
      <div className="app">
        <Navbar location={location} onLocationSelect={updateLocation} />
        {error && (
          <div className="geo-warning">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v4m0 4h.01" />
            </svg>
            <span>Could not detect location: {error}. Showing data for {location?.name || 'New Delhi'}.</span>
          </div>
        )}
        <main className="main-content">
          <Routes>
            <Route path="/" element={<CurrentWeather location={location} />} />
            <Route path="/historical" element={<HistoricalWeather location={location} />} />
            <Route path="*" element={
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '16px', color: 'var(--text-secondary)' }}>
                <span style={{ fontSize: '4rem' }}>🌧️</span>
                <h2 style={{ fontSize: '1.5rem', color: 'var(--text-primary)' }}>404 — Page Not Found</h2>
                <p>The page you're looking for doesn't exist.</p>
                <a href="/" style={{ padding: '10px 24px', background: 'var(--gradient-primary)', borderRadius: '9999px', color: 'white', fontWeight: 600, textDecoration: 'none' }}>Go Home</a>
              </div>
            } />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
