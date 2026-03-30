import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Hook to fetch weather data with caching and deduplication
 */
export function useWeatherData(fetchFn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const cacheRef = useRef({});

  const fetchData = useCallback(async () => {
    const cacheKey = JSON.stringify(deps);
    
    // Check cache
    if (cacheRef.current[cacheKey]) {
      setData(cacheRef.current[cacheKey]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await fetchFn();
      
      cacheRef.current[cacheKey] = result;
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, deps);

  useEffect(() => {
    fetchData();
    return () => {};
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}
