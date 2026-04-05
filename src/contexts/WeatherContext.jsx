import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { fetchAllWeatherData } from '../services/weatherApi';
import { getCurrentPosition } from '../services/locationService';
import { detectAlerts, sendBrowserNotification } from '../services/alertEngine';
import {
  getPreferences, savePreferences as persistPrefs,
  getLastLocation, saveLastLocation,
  getAlertPreferences,
  getSavedCities,
} from '../services/storageService';
import { DEFAULT_LOCATION } from '../services/locationService';

const WeatherContext = createContext(null);

export function WeatherProvider({ children }) {
  const [location, setLocation] = useState(null);
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [preferences, setPreferencesState] = useState(getPreferences());
  const [alerts, setAlerts] = useState([]);
  const [activeTab, setActiveTab] = useState('home');
  const [locationPermission, setLocationPermission] = useState('prompt');
  const [savedCities, setSavedCities] = useState(getSavedCities());

  const updatePreferences = useCallback((newPrefs) => {
    const updated = persistPrefs(newPrefs);
    setPreferencesState(updated);
  }, []);

  const refreshSavedCities = useCallback(() => {
    setSavedCities(getSavedCities());
  }, []);

  const fetchWeather = useCallback(async (loc) => {
    if (!loc) return;
    setLoading(true);
    setError(null);
    try {
      const unit = preferences.temperatureUnit || 'celsius';
      const data = await fetchAllWeatherData(loc.latitude, loc.longitude, unit);
      setWeatherData(data);

      // Detect alerts
      const alertPrefs = getAlertPreferences();
      const detected = detectAlerts(data, alertPrefs);
      setAlerts(detected);

      // Send browser notifications for new alerts
      if (alertPrefs.browserNotifications) {
        detected.forEach(a => sendBrowserNotification(a));
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch weather data');
      console.error('Weather fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [preferences.temperatureUnit]);

  const changeLocation = useCallback((newLocation) => {
    setLocation(newLocation);
    saveLastLocation(newLocation);
    fetchWeather(newLocation);
  }, [fetchWeather]);

  const refreshWeather = useCallback(() => {
    if (location) fetchWeather(location);
  }, [location, fetchWeather]);

  // Initial location detection
  useEffect(() => {
    async function init() {
      // Try last saved location first
      const lastLoc = getLastLocation();
      if (lastLoc) {
        setLocation(lastLoc);
        fetchWeather(lastLoc);
        return;
      }

      // Try GPS
      try {
        const pos = await getCurrentPosition();
        setLocationPermission('granted');
        const loc = {
          name: 'My Location',
          latitude: pos.latitude,
          longitude: pos.longitude,
        };
        setLocation(loc);
        saveLastLocation(loc);
        fetchWeather(loc);
      } catch (err) {
        if (err.code === 1) {
          setLocationPermission('denied');
        }
        // Fallback to default
        setLocation(DEFAULT_LOCATION);
        saveLastLocation(DEFAULT_LOCATION);
        fetchWeather(DEFAULT_LOCATION);
      }
    }
    init();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Re-fetch when unit changes
  useEffect(() => {
    if (location) fetchWeather(location);
  }, [preferences.temperatureUnit]); // eslint-disable-line react-hooks/exhaustive-deps

  const value = {
    location,
    weatherData,
    loading,
    error,
    preferences,
    alerts,
    activeTab,
    locationPermission,
    savedCities,
    setActiveTab,
    changeLocation,
    refreshWeather,
    updatePreferences,
    refreshSavedCities,
    setLocationPermission,
  };

  return <WeatherContext.Provider value={value}>{children}</WeatherContext.Provider>;
}

export function useWeather() {
  const ctx = useContext(WeatherContext);
  if (!ctx) throw new Error('useWeather must be used within WeatherProvider');
  return ctx;
}
