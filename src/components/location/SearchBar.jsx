import { useState, useRef, useEffect } from 'react';
import { debouncedSearch, formatLocation } from '../../services/geocodingApi';
import { useWeather } from '../../contexts/WeatherContext';
import { Search, X, MapPin, Loader } from 'lucide-react';

export default function SearchBar() {
  const { changeLocation } = useWeather();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [searching, setSearching] = useState(false);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleInputChange(e) {
    const val = e.target.value;
    setQuery(val);
    setSelectedIndex(-1);

    if (val.length >= 2) {
      setSearching(true);
      debouncedSearch(val, (res) => {
        setResults(res);
        setIsOpen(res.length > 0);
        setSearching(false);
      });
    } else {
      setResults([]);
      setIsOpen(false);
      setSearching(false);
    }
  }

  function handleSelect(city) {
    changeLocation(city);
    setQuery('');
    setResults([]);
    setIsOpen(false);
    inputRef.current?.blur();
  }

  function handleKeyDown(e) {
    if (!isOpen) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && selectedIndex >= 0) {
      e.preventDefault();
      handleSelect(results[selectedIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  }

  function handleClear() {
    setQuery('');
    setResults([]);
    setIsOpen(false);
    inputRef.current?.focus();
  }

  return (
    <div className="search-bar" ref={dropdownRef}>
      <div className="search-input-wrapper">
        <Search size={18} className="search-icon" />
        <input
          ref={inputRef}
          type="text"
          placeholder="Search city..."
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => results.length > 0 && setIsOpen(true)}
          className="search-input"
          id="city-search-input"
          autoComplete="off"
        />
        {searching && <Loader size={16} className="search-spinner" />}
        {query && !searching && (
          <button className="search-clear" onClick={handleClear} aria-label="Clear search">
            <X size={16} />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="search-dropdown glass-card">
          {results.map((city, i) => (
            <button
              key={city.id}
              className={`search-result ${i === selectedIndex ? 'search-result-selected' : ''}`}
              onClick={() => handleSelect(city)}
              onMouseEnter={() => setSelectedIndex(i)}
            >
              <MapPin size={14} />
              <div className="search-result-text">
                <span className="search-result-name">{city.name}</span>
                <span className="search-result-detail">
                  {[city.admin1, city.country].filter(Boolean).join(', ')}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
