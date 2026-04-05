export function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        });
      },
      (err) => {
        reject(err);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000, // 5 minutes cache
      }
    );
  });
}

export async function getPermissionState() {
  try {
    if (navigator.permissions) {
      const result = await navigator.permissions.query({ name: 'geolocation' });
      return result.state; // 'granted' | 'denied' | 'prompt'
    }
  } catch {
    // permissions API not supported
  }
  return 'prompt';
}

// Reverse geocoding via Open-Meteo — find nearest city to coords
export async function reverseGeocode(lat, lng) {
  try {
    // Use geocoding search with coordinates to find nearest named place
    const response = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        `${lat.toFixed(2)},${lng.toFixed(2)}`
      )}&count=1&language=en&format=json`
    );
    // Fallback: just return coords if reverse geocoding fails
    if (!response.ok) {
      return { name: `${lat.toFixed(2)}, ${lng.toFixed(2)}`, latitude: lat, longitude: lng };
    }
    const data = await response.json();
    if (data.results && data.results.length > 0) {
      const r = data.results[0];
      return {
        id: r.id,
        name: r.name,
        latitude: r.latitude,
        longitude: r.longitude,
        country: r.country || '',
        admin1: r.admin1 || '',
      };
    }
    return { name: `${lat.toFixed(2)}, ${lng.toFixed(2)}`, latitude: lat, longitude: lng };
  } catch {
    return { name: `${lat.toFixed(2)}, ${lng.toFixed(2)}`, latitude: lat, longitude: lng };
  }
}

// Default location (London) when no GPS
export const DEFAULT_LOCATION = {
  id: 2643743,
  name: 'London',
  latitude: 51.5074,
  longitude: -0.1278,
  country: 'United Kingdom',
  admin1: 'England',
};
