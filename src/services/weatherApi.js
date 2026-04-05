const BASE_URL = 'https://api.open-meteo.com/v1';

async function fetchWithRetry(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.reason || `HTTP ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      if (i === retries - 1) throw error;
      await new Promise(r => setTimeout(r, 1000 * (i + 1)));
    }
  }
}

export async function fetchCurrentWeather(lat, lng, temperatureUnit = 'celsius') {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lng,
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'rain',
      'showers',
      'snowfall',
      'weather_code',
      'cloud_cover',
      'pressure_msl',
      'surface_pressure',
      'wind_speed_10m',
      'wind_direction_10m',
      'wind_gusts_10m',
    ].join(','),
    daily: [
      'temperature_2m_max',
      'temperature_2m_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_sum',
    ].join(','),
    temperature_unit: temperatureUnit,
    wind_speed_unit: 'kmh',
    timezone: 'auto',
    forecast_days: 1,
  });

  return fetchWithRetry(`${BASE_URL}/forecast?${params}`);
}

export async function fetchHourlyForecast(lat, lng, temperatureUnit = 'celsius') {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lng,
    hourly: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'precipitation_probability',
      'precipitation',
      'weather_code',
      'wind_speed_10m',
      'visibility',
      'uv_index',
      'is_day',
    ].join(','),
    daily: ['sunrise', 'sunset'].join(','),
    temperature_unit: temperatureUnit,
    wind_speed_unit: 'kmh',
    timezone: 'auto',
    forecast_days: 2,
  });

  return fetchWithRetry(`${BASE_URL}/forecast?${params}`);
}

export async function fetchDailyForecast(lat, lng, temperatureUnit = 'celsius') {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lng,
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'apparent_temperature_max',
      'apparent_temperature_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
      'wind_gusts_10m_max',
      'wind_direction_10m_dominant',
    ].join(','),
    temperature_unit: temperatureUnit,
    wind_speed_unit: 'kmh',
    timezone: 'auto',
    forecast_days: 7,
  });

  return fetchWithRetry(`${BASE_URL}/forecast?${params}`);
}

export async function fetchHistoricalWeather(lat, lng, startDate, endDate, temperatureUnit = 'celsius') {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lng,
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'apparent_temperature_max',
      'apparent_temperature_min',
      'precipitation_sum',
      'wind_speed_10m_max',
    ].join(','),
    temperature_unit: temperatureUnit,
    wind_speed_unit: 'kmh',
    timezone: 'auto',
    start_date: startDate,
    end_date: endDate,
  });

  return fetchWithRetry(`${BASE_URL}/forecast?${params}&past_days=0`);
}

// Extended forecast + current data combined in one call
export async function fetchAllWeatherData(lat, lng, temperatureUnit = 'celsius') {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lng,
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'rain',
      'showers',
      'snowfall',
      'weather_code',
      'cloud_cover',
      'pressure_msl',
      'surface_pressure',
      'wind_speed_10m',
      'wind_direction_10m',
      'wind_gusts_10m',
    ].join(','),
    hourly: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'precipitation_probability',
      'precipitation',
      'weather_code',
      'wind_speed_10m',
      'wind_direction_10m',
      'visibility',
      'uv_index',
      'is_day',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'apparent_temperature_max',
      'apparent_temperature_min',
      'sunrise',
      'sunset',
      'uv_index_max',
      'precipitation_sum',
      'precipitation_probability_max',
      'wind_speed_10m_max',
      'wind_gusts_10m_max',
      'wind_direction_10m_dominant',
    ].join(','),
    temperature_unit: temperatureUnit,
    wind_speed_unit: 'kmh',
    timezone: 'auto',
    forecast_days: 7,
  });

  return fetchWithRetry(`${BASE_URL}/forecast?${params}`);
}

// Historical archive data
export async function fetchArchiveWeather(lat, lng, startDate, endDate, temperatureUnit = 'celsius') {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lng,
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'precipitation_sum',
      'wind_speed_10m_max',
    ].join(','),
    temperature_unit: temperatureUnit,
    wind_speed_unit: 'kmh',
    timezone: 'auto',
    start_date: startDate,
    end_date: endDate,
  });

  return fetchWithRetry(`https://archive-api.open-meteo.com/v1/archive?${params}`);
}
