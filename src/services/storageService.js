const KEYS = {
  SAVED_CITIES: 'weather_app_saved_cities',
  PREFERENCES: 'weather_app_preferences',
  LAST_LOCATION: 'weather_app_last_location',
  ALERT_PREFS: 'weather_app_alert_prefs',
};

function getItem(key, defaultValue = null) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setItem(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// --- Saved Cities ---
export function getSavedCities() {
  return getItem(KEYS.SAVED_CITIES, []);
}

export function saveCity(city) {
  const cities = getSavedCities();
  // Check for duplicates by lat/lng proximity
  const isDuplicate = cities.some(
    c => Math.abs(c.latitude - city.latitude) < 0.01 && Math.abs(c.longitude - city.longitude) < 0.01
  );
  if (isDuplicate) return { success: false, reason: 'City already saved' };
  
  const newCity = {
    id: city.id || Date.now(),
    name: city.name,
    latitude: city.latitude,
    longitude: city.longitude,
    country: city.country || '',
    admin1: city.admin1 || '',
    addedAt: new Date().toISOString(),
  };
  cities.push(newCity);
  setItem(KEYS.SAVED_CITIES, cities);
  return { success: true, city: newCity };
}

export function removeCity(cityId) {
  const cities = getSavedCities();
  const filtered = cities.filter(c => c.id !== cityId);
  setItem(KEYS.SAVED_CITIES, filtered);
  return filtered;
}

export function isCitySaved(lat, lng) {
  const cities = getSavedCities();
  return cities.some(
    c => Math.abs(c.latitude - lat) < 0.01 && Math.abs(c.longitude - lng) < 0.01
  );
}

// --- Preferences ---
export function getPreferences() {
  return getItem(KEYS.PREFERENCES, {
    temperatureUnit: 'celsius',
    theme: 'auto',
  });
}

export function savePreferences(prefs) {
  const current = getPreferences();
  const updated = { ...current, ...prefs };
  setItem(KEYS.PREFERENCES, updated);
  return updated;
}

// --- Last Location ---
export function getLastLocation() {
  return getItem(KEYS.LAST_LOCATION, null);
}

export function saveLastLocation(location) {
  setItem(KEYS.LAST_LOCATION, location);
}

// --- Alert Preferences ---
export function getAlertPreferences() {
  return getItem(KEYS.ALERT_PREFS, {
    enabled: true,
    browserNotifications: false,
    types: {
      extremeHeat: true,
      extremeCold: true,
      highWind: true,
      heavyRain: true,
      snow: true,
      thunderstorm: true,
      lowVisibility: true,
      highUV: true,
    },
  });
}

export function saveAlertPreferences(prefs) {
  const current = getAlertPreferences();
  const updated = { ...current, ...prefs };
  setItem(KEYS.ALERT_PREFS, updated);
  return updated;
}
