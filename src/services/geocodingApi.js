const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';

let debounceTimer = null;

export async function searchCities(query, count = 8) {
  if (!query || query.length < 2) return [];

  const params = new URLSearchParams({
    name: query,
    count: count,
    language: 'en',
    format: 'json',
  });

  try {
    const response = await fetch(`${GEOCODING_URL}?${params}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    return (data.results || []).map(r => ({
      id: r.id,
      name: r.name,
      latitude: r.latitude,
      longitude: r.longitude,
      country: r.country || '',
      admin1: r.admin1 || '',
      countryCode: r.country_code || '',
      elevation: r.elevation,
      timezone: r.timezone,
    }));
  } catch (error) {
    console.error('Geocoding search error:', error);
    return [];
  }
}

export function debouncedSearch(query, callback, delay = 300) {
  clearTimeout(debounceTimer);
  if (!query || query.length < 2) {
    callback([]);
    return;
  }
  debounceTimer = setTimeout(async () => {
    const results = await searchCities(query);
    callback(results);
  }, delay);
}

export function formatLocation(city) {
  if (!city) return '';
  const parts = [city.name];
  if (city.admin1) parts.push(city.admin1);
  if (city.country) parts.push(city.country);
  return parts.join(', ');
}
