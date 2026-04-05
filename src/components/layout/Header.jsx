import SearchBar from '../location/SearchBar';
import { useWeather } from '../../contexts/WeatherContext';
import { MapPin, Settings, Moon, Sun, Navigation } from 'lucide-react';
import { useState } from 'react';
import { getCurrentPosition } from '../../services/locationService';

export default function Header({ onOpenSettings }) {
  const { location, preferences, updatePreferences, changeLocation } = useWeather();
  const [locating, setLocating] = useState(false);

  const isDark = preferences.theme === 'dark' || 
    (preferences.theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  function toggleTheme() {
    updatePreferences({ theme: isDark ? 'light' : 'dark' });
  }

  async function handleLocateMe() {
    setLocating(true);
    try {
      const pos = await getCurrentPosition();
      changeLocation({
        name: 'My Location',
        latitude: pos.latitude,
        longitude: pos.longitude,
      });
    } catch { /* ignore */ }
    setLocating(false);
  }

  return (
    <header className="app-header">
      <div className="header-left">
        <div className="header-brand">
          <span className="header-logo">⛅</span>
          <span className="header-title">WeatherVue</span>
        </div>
        <div className="header-location">
          <MapPin size={14} />
          <span>{location?.name || 'Loading...'}</span>
        </div>
      </div>

      <div className="header-center">
        <SearchBar />
      </div>

      <div className="header-right">
        <button
          className="btn-icon header-btn"
          onClick={handleLocateMe}
          disabled={locating}
          aria-label="Use my location"
          title="Use my location"
        >
          <Navigation size={18} className={locating ? 'search-spinner' : ''} />
        </button>
        <button
          className="btn-icon header-btn"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          title="Toggle theme"
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <button
          className="btn-icon header-btn"
          onClick={onOpenSettings}
          aria-label="Settings"
          title="Settings"
        >
          <Settings size={18} />
        </button>
      </div>
    </header>
  );
}
