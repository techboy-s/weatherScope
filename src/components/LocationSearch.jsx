import { useState, useRef, useEffect } from 'react';
import { searchLocations } from '../services/weatherApi';
import './LocationSearch.css';

export default function LocationSearch({ onLocationSelect }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);
  const debounceRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const handleSearch = (value) => {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (value.length < 2) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      const locations = await searchLocations(value);
      setResults(locations);
      setIsOpen(locations.length > 0);
      setLoading(false);
    }, 300);
  };

  const selectLocation = (loc) => {
    onLocationSelect(loc.latitude, loc.longitude, `${loc.name}, ${loc.country || ''}`);
    setQuery('');
    setIsOpen(false);
    setResults([]);
  };

  return (
    <div className="location-search" ref={dropdownRef}>
      <div className="search-input-wrapper">
        <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
        <input
          ref={inputRef}
          id="location-search-input"
          type="text"
          placeholder="Search city or location..."
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => results.length > 0 && setIsOpen(true)}
          className="search-input"
        />
        {loading && <div className="search-spinner" />}
      </div>

      {isOpen && (
        <ul className="search-dropdown">
          {results.map((loc, i) => (
            <li key={`${loc.id || i}`} onClick={() => selectLocation(loc)} className="search-result-item">
              <svg className="pin-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <div className="result-info">
                <span className="result-name">{loc.name}</span>
                <span className="result-details">
                  {[loc.admin1, loc.country].filter(Boolean).join(', ')}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
