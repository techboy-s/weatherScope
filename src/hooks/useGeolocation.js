import { useState, useEffect, useCallback } from 'react';
import { reverseGeocode } from '../services/weatherApi';

/**
 * Hook to detect user's geolocation and resolve city name via reverse geocoding
 */
export function useGeolocation() {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const detectLocation = useCallback(() => {
    setLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      // Fallback to Delhi
      setLocation({ lat: 28.6139, lon: 77.2090, name: 'New Delhi' });
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        // Resolve actual city name via reverse geocoding
        let cityName = 'Your Location';
        try {
          const name = await reverseGeocode(lat, lon);
          if (name) {
            cityName = name;
          }
        } catch (err) {
          console.warn('Reverse geocoding failed:', err);
        }

        setLocation({ lat, lon, name: cityName });
        setError(null); // Explicitly clear any previous error
        setLoading(false);
      },
      (err) => {
        console.warn('Geolocation error:', err.message);
        setError(err.message);
        // Fallback to Delhi
        setLocation({ lat: 28.6139, lon: 77.2090, name: 'New Delhi' });
        setLoading(false);
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- geolocation API uses callbacks, state updates are intentional
    detectLocation();
  }, [detectLocation]);

  const updateLocation = useCallback((lat, lon, name) => {
    setLocation({ lat, lon, name });
    setError(null);
  }, []);

  return { location, error, loading, updateLocation, detectLocation };
}
