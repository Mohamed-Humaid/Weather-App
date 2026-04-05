// WMO Weather interpretation codes (WW)
// https://open-meteo.com/en/docs
const WMO_CODES = {
  0: { description: 'Clear sky', icon: 'Sun', night_icon: 'Moon' },
  1: { description: 'Mainly clear', icon: 'Sun', night_icon: 'Moon' },
  2: { description: 'Partly cloudy', icon: 'CloudSun', night_icon: 'CloudMoon' },
  3: { description: 'Overcast', icon: 'Cloud', night_icon: 'Cloud' },
  45: { description: 'Fog', icon: 'CloudFog', night_icon: 'CloudFog' },
  48: { description: 'Depositing rime fog', icon: 'CloudFog', night_icon: 'CloudFog' },
  51: { description: 'Light drizzle', icon: 'CloudDrizzle', night_icon: 'CloudDrizzle' },
  53: { description: 'Moderate drizzle', icon: 'CloudDrizzle', night_icon: 'CloudDrizzle' },
  55: { description: 'Dense drizzle', icon: 'CloudDrizzle', night_icon: 'CloudDrizzle' },
  56: { description: 'Freezing drizzle', icon: 'CloudSnow', night_icon: 'CloudSnow' },
  57: { description: 'Heavy freezing drizzle', icon: 'CloudSnow', night_icon: 'CloudSnow' },
  61: { description: 'Slight rain', icon: 'CloudRain', night_icon: 'CloudRain' },
  63: { description: 'Moderate rain', icon: 'CloudRain', night_icon: 'CloudRain' },
  65: { description: 'Heavy rain', icon: 'CloudRainWind', night_icon: 'CloudRainWind' },
  66: { description: 'Freezing rain', icon: 'CloudSnow', night_icon: 'CloudSnow' },
  67: { description: 'Heavy freezing rain', icon: 'CloudSnow', night_icon: 'CloudSnow' },
  71: { description: 'Slight snow', icon: 'Snowflake', night_icon: 'Snowflake' },
  73: { description: 'Moderate snow', icon: 'Snowflake', night_icon: 'Snowflake' },
  75: { description: 'Heavy snow', icon: 'Snowflake', night_icon: 'Snowflake' },
  77: { description: 'Snow grains', icon: 'Snowflake', night_icon: 'Snowflake' },
  80: { description: 'Slight rain showers', icon: 'CloudRain', night_icon: 'CloudRain' },
  81: { description: 'Moderate rain showers', icon: 'CloudRain', night_icon: 'CloudRain' },
  82: { description: 'Violent rain showers', icon: 'CloudRainWind', night_icon: 'CloudRainWind' },
  85: { description: 'Slight snow showers', icon: 'Snowflake', night_icon: 'Snowflake' },
  86: { description: 'Heavy snow showers', icon: 'Snowflake', night_icon: 'Snowflake' },
  95: { description: 'Thunderstorm', icon: 'CloudLightning', night_icon: 'CloudLightning' },
  96: { description: 'Thunderstorm with slight hail', icon: 'CloudLightning', night_icon: 'CloudLightning' },
  99: { description: 'Thunderstorm with heavy hail', icon: 'CloudLightning', night_icon: 'CloudLightning' },
};

export function getWeatherInfo(code) {
  return WMO_CODES[code] || { description: 'Unknown', icon: 'Cloud', night_icon: 'Cloud' };
}

export function isNightTime(hour, sunrise, sunset) {
  if (sunrise && sunset) {
    const sunriseHour = parseInt(sunrise.split('T')[1]?.split(':')[0] || '6');
    const sunsetHour = parseInt(sunset.split('T')[1]?.split(':')[0] || '18');
    return hour < sunriseHour || hour >= sunsetHour;
  }
  return hour < 6 || hour >= 20;
}

export function getWeatherGradient(code, isNight = false) {
  if (isNight) {
    return 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)';
  }
  if (code <= 1) return 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)';
  if (code <= 3) return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  if (code <= 48) return 'linear-gradient(135deg, #a8c0ff 0%, #3f2b96 100%)';
  if (code <= 57) return 'linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)';
  if (code <= 67) return 'linear-gradient(135deg, #4e54c8 0%, #8f94fb 100%)';
  if (code <= 77) return 'linear-gradient(135deg, #e6e9f0 0%, #eef1f5 100%)';
  if (code <= 82) return 'linear-gradient(135deg, #373b44 0%, #4286f4 100%)';
  if (code <= 86) return 'linear-gradient(135deg, #dce35b 0%, #45b649 50%, #e6e9f0 100%)';
  return 'linear-gradient(135deg, #1e1e2f 0%, #3d3d5c 50%, #5c2d91 100%)';
}

// Temperature conversions
export function celsiusToFahrenheit(c) {
  return (c * 9) / 5 + 32;
}

export function fahrenheitToCelsius(f) {
  return ((f - 32) * 5) / 9;
}

export function formatTemp(temp, unit = 'celsius') {
  if (temp == null) return '--';
  const val = unit === 'fahrenheit' ? celsiusToFahrenheit(temp) : temp;
  return `${Math.round(val)}°`;
}

// Wind speed conversions
export function kmhToMph(kmh) {
  return kmh * 0.621371;
}

export function formatWindSpeed(speed, unit = 'celsius') {
  if (speed == null) return '--';
  if (unit === 'fahrenheit') {
    return `${Math.round(kmhToMph(speed))} mph`;
  }
  return `${Math.round(speed)} km/h`;
}

// Wind direction
export function getWindDirection(degrees) {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  return dirs[Math.round(degrees / 22.5) % 16] || 'N';
}

// Date formatting
export function formatHour(isoString) {
  const date = new Date(isoString);
  const hours = date.getHours();
  if (hours === 0) return '12 AM';
  if (hours === 12) return '12 PM';
  return hours > 12 ? `${hours - 12} PM` : `${hours} AM`;
}

export function formatDay(isoString) {
  const date = new Date(isoString);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

export function formatFullDate(isoString) {
  return new Date(isoString).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function formatDateShort(date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// UV Index description
export function getUVDescription(uv) {
  if (uv <= 2) return 'Low';
  if (uv <= 5) return 'Moderate';
  if (uv <= 7) return 'High';
  if (uv <= 10) return 'Very High';
  return 'Extreme';
}

export function getUVColor(uv) {
  if (uv <= 2) return '#4ade80';
  if (uv <= 5) return '#fbbf24';
  if (uv <= 7) return '#fb923c';
  if (uv <= 10) return '#ef4444';
  return '#7c3aed';
}

// Visibility description
export function getVisibilityDescription(meters) {
  if (meters >= 10000) return 'Excellent';
  if (meters >= 5000) return 'Good';
  if (meters >= 2000) return 'Moderate';
  if (meters >= 1000) return 'Poor';
  return 'Very Poor';
}

// Humidity comfort level
export function getHumidityDescription(humidity) {
  if (humidity <= 30) return 'Dry';
  if (humidity <= 60) return 'Comfortable';
  if (humidity <= 80) return 'Humid';
  return 'Very Humid';
}

// Pressure trend
export function getPressureDescription(pressure) {
  if (pressure >= 1025) return 'High';
  if (pressure >= 1010) return 'Normal';
  return 'Low';
}

// Calculate heat index (feels like)
export function calculateHeatIndex(tempC, humidity) {
  if (tempC < 27 || humidity < 40) return tempC;
  const T = celsiusToFahrenheit(tempC);
  const R = humidity;
  let HI = -42.379 + 2.04901523 * T + 10.14333127 * R
    - 0.22475541 * T * R - 0.00683783 * T * T
    - 0.05481717 * R * R + 0.00122874 * T * T * R
    + 0.00085282 * T * R * R - 0.00000199 * T * T * R * R;
  return fahrenheitToCelsius(HI);
}
