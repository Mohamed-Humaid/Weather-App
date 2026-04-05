import { useWeather } from '../../contexts/WeatherContext';
import { getCurrentPosition } from '../../services/locationService';
import { MapPin, Navigation, AlertCircle, Search } from 'lucide-react';
import { useState } from 'react';

export default function LocationPermission({ onClose }) {
  const { changeLocation, setLocationPermission, setActiveTab } = useWeather();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleUseLocation() {
    setLoading(true);
    setError(null);
    try {
      const pos = await getCurrentPosition();
      setLocationPermission('granted');
      changeLocation({
        name: 'My Location',
        latitude: pos.latitude,
        longitude: pos.longitude,
      });
      onClose?.();
    } catch (err) {
      if (err.code === 1) {
        setLocationPermission('denied');
        setError('Location permission denied. You can search for a city instead.');
      } else {
        setError('Unable to get your location. Please try again or search manually.');
      }
    } finally {
      setLoading(false);
    }
  }

  function handleSearchInstead() {
    onClose?.();
    // Focus the search input
    setTimeout(() => {
      document.getElementById('city-search-input')?.focus();
    }, 100);
  }

  return (
    <div className="location-permission-overlay" onClick={onClose}>
      <div className="location-permission-modal glass-card" onClick={e => e.stopPropagation()}>
        <div className="location-permission-icon">
          <MapPin size={40} />
        </div>
        <h2>Enable Location</h2>
        <p>Allow location access to get weather for your current position, or search for a city manually.</p>

        {error && (
          <div className="location-permission-error">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <div className="location-permission-actions">
          <button
            className="btn-primary"
            onClick={handleUseLocation}
            disabled={loading}
          >
            {loading ? (
              <span className="btn-loading">Detecting...</span>
            ) : (
              <>
                <Navigation size={18} />
                Use My Location
              </>
            )}
          </button>
          <button className="btn-secondary" onClick={handleSearchInstead}>
            <Search size={18} />
            Search City
          </button>
        </div>
      </div>
    </div>
  );
}
