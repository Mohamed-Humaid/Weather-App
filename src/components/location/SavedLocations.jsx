import { useState, useEffect } from 'react';
import { useWeather } from '../../contexts/WeatherContext';
import { saveCity, removeCity as removeCityFromStorage, isCitySaved } from '../../services/storageService';
import { fetchCurrentWeather } from '../../services/weatherApi';
import { getWeatherInfo, formatTemp } from '../../services/weatherUtils';
import * as Icons from 'lucide-react';

export default function SavedLocations() {
  const { savedCities, refreshSavedCities, changeLocation, location, preferences } = useWeather();
  const [cityWeather, setCityWeather] = useState({});
  const [loadingWeather, setLoadingWeather] = useState(false);

  // Fetch mini weather for each saved city
  useEffect(() => {
    async function fetchAll() {
      if (savedCities.length === 0) return;
      setLoadingWeather(true);
      const weather = {};
      await Promise.allSettled(
        savedCities.map(async (city) => {
          try {
            const data = await fetchCurrentWeather(city.latitude, city.longitude, preferences.temperatureUnit);
            weather[city.id] = data;
          } catch { /* skip */ }
        })
      );
      setCityWeather(weather);
      setLoadingWeather(false);
    }
    fetchAll();
  }, [savedCities, preferences.temperatureUnit]);

  function handleSaveCurrentLocation() {
    if (!location) return;
    const result = saveCity(location);
    if (result.success) {
      refreshSavedCities();
    }
  }

  function handleRemoveCity(e, cityId) {
    e.stopPropagation();
    removeCityFromStorage(cityId);
    refreshSavedCities();
  }

  function handleSelectCity(city) {
    changeLocation(city);
  }

  const currentSaved = location ? isCitySaved(location.latitude, location.longitude) : false;

  return (
    <div className="saved-locations">
      <div className="section-header">
        <Icons.BookmarkPlus size={20} />
        <h3>Saved Locations</h3>
        {location && !currentSaved && (
          <button className="btn-save-current" onClick={handleSaveCurrentLocation}>
            <Icons.Plus size={16} />
            Save Current
          </button>
        )}
      </div>

      {savedCities.length === 0 ? (
        <div className="saved-empty glass-card">
          <Icons.MapPinOff size={40} />
          <h4>No Saved Locations</h4>
          <p>Search for a city and save it for quick access to its weather.</p>
          {location && !currentSaved && (
            <button className="btn-primary" onClick={handleSaveCurrentLocation}>
              <Icons.Plus size={16} />
              Save {location.name}
            </button>
          )}
        </div>
      ) : (
        <div className="saved-grid">
          {savedCities.map((city) => {
            const w = cityWeather[city.id];
            const current = w?.current;
            const weatherInfo = current ? getWeatherInfo(current.weather_code) : null;
            const IconComponent = weatherInfo ? (Icons[weatherInfo.icon] || Icons.Cloud) : Icons.Cloud;
            const isActive = location && Math.abs(location.latitude - city.latitude) < 0.01;

            return (
              <div
                key={city.id}
                className={`saved-city-card glass-card ${isActive ? 'saved-city-active' : ''}`}
                onClick={() => handleSelectCity(city)}
              >
                <div className="saved-city-header">
                  <div className="saved-city-name">
                    <Icons.MapPin size={14} />
                    <span>{city.name}</span>
                  </div>
                  <button
                    className="saved-city-remove"
                    onClick={(e) => handleRemoveCity(e, city.id)}
                    aria-label={`Remove ${city.name}`}
                  >
                    <Icons.X size={14} />
                  </button>
                </div>
                {current ? (
                  <div className="saved-city-weather">
                    <IconComponent size={28} />
                    <span className="saved-city-temp">
                      {formatTemp(current.temperature_2m, preferences.temperatureUnit)}
                    </span>
                    <span className="saved-city-desc">{weatherInfo?.description}</span>
                  </div>
                ) : (
                  <div className="saved-city-weather">
                    {loadingWeather ? (
                      <Icons.Loader size={20} className="search-spinner" />
                    ) : (
                      <span className="saved-city-desc">{city.country}</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
