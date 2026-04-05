// Threshold-based alert engine — detects severe conditions from weather data

const SEVERITY = {
  ADVISORY: { level: 'advisory', color: '#fbbf24', label: 'Advisory', priority: 1 },
  WATCH: { level: 'watch', color: '#fb923c', label: 'Watch', priority: 2 },
  WARNING: { level: 'warning', color: '#ef4444', label: 'Warning', priority: 3 },
  EXTREME: { level: 'extreme', color: '#7c3aed', label: 'Extreme', priority: 4 },
};

const SAFETY_TIPS = {
  extremeHeat: [
    'Stay hydrated — drink water frequently',
    'Avoid outdoor activities during peak hours (11 AM – 3 PM)',
    'Wear light colored, loose-fitting clothing',
    'Apply sunscreen with SPF 30+',
    'Check on elderly neighbors and pets',
  ],
  extremeCold: [
    'Dress in warm layers and cover extremities',
    'Limit time outdoors to avoid frostbite',
    'Keep your home heated adequately',
    'Watch for signs of hypothermia',
    'Ensure vehicles are winterized',
  ],
  highWind: [
    'Secure loose outdoor objects',
    'Avoid driving high-profile vehicles',
    'Stay away from trees and power lines',
    'Close and secure windows',
    'Be cautious when walking outdoors',
  ],
  heavyRain: [
    'Avoid walking or driving through flooded areas',
    'Move to higher ground if near waterways',
    'Keep emergency supplies accessible',
    'Clear drains and gutters around your property',
    'Monitor local weather updates',
  ],
  snow: [
    'Drive slowly and increase following distance',
    'Keep an emergency kit in your vehicle',
    'Clear snow from walkways to prevent falls',
    'Dress in warm, waterproof layers',
    'Avoid overexertion when shoveling snow',
  ],
  thunderstorm: [
    'Seek shelter in a sturdy building immediately',
    'Avoid open fields, hilltops, and tall trees',
    'Stay away from windows and doors',
    'Unplug sensitive electronics',
    'Wait 30 minutes after the last thunder before going outside',
  ],
  lowVisibility: [
    'Use low-beam headlights when driving',
    'Reduce speed and increase following distance',
    'Use fog lights if available',
    'Avoid sudden lane changes',
    'Pull over safely if visibility drops too low',
  ],
  highUV: [
    'Apply broad-spectrum sunscreen (SPF 30+)',
    'Wear UV-protective sunglasses',
    'Seek shade during midday hours',
    'Wear a wide-brimmed hat',
    'Reapply sunscreen every 2 hours',
  ],
};

export function detectAlerts(weatherData, alertPrefs) {
  const alerts = [];
  if (!weatherData || !alertPrefs?.enabled) return alerts;

  const current = weatherData.current;
  const daily = weatherData.daily;
  const hourly = weatherData.hourly;
  if (!current) return alerts;

  const types = alertPrefs.types || {};

  // Extreme Heat
  if (types.extremeHeat !== false) {
    const temp = current.temperature_2m;
    if (temp >= 42) {
      alerts.push(createAlert('extremeHeat', 'Extreme Heat Alert', 
        `Temperature has reached ${Math.round(temp)}°C — dangerously hot conditions.`, SEVERITY.EXTREME));
    } else if (temp >= 38) {
      alerts.push(createAlert('extremeHeat', 'Heat Warning', 
        `Temperature is ${Math.round(temp)}°C — limit outdoor exposure.`, SEVERITY.WARNING));
    } else if (temp >= 35) {
      alerts.push(createAlert('extremeHeat', 'Heat Watch', 
        `Temperature is ${Math.round(temp)}°C — stay hydrated.`, SEVERITY.WATCH));
    }
  }

  // Extreme Cold
  if (types.extremeCold !== false) {
    const temp = current.temperature_2m;
    if (temp <= -20) {
      alerts.push(createAlert('extremeCold', 'Extreme Cold Alert', 
        `Temperature has dropped to ${Math.round(temp)}°C — risk of frostbite.`, SEVERITY.EXTREME));
    } else if (temp <= -10) {
      alerts.push(createAlert('extremeCold', 'Cold Warning', 
        `Temperature is ${Math.round(temp)}°C — limit time outdoors.`, SEVERITY.WARNING));
    } else if (temp <= 0) {
      alerts.push(createAlert('extremeCold', 'Cold Advisory', 
        `Temperature is ${Math.round(temp)}°C — bundle up warmly.`, SEVERITY.ADVISORY));
    }
  }

  // High Wind
  if (types.highWind !== false) {
    const windSpeed = current.wind_speed_10m;
    const gusts = current.wind_gusts_10m;
    if (gusts >= 100 || windSpeed >= 80) {
      alerts.push(createAlert('highWind', 'Storm Force Wind Alert', 
        `Wind gusts up to ${Math.round(gusts || windSpeed)} km/h — extremely dangerous.`, SEVERITY.EXTREME));
    } else if (gusts >= 80 || windSpeed >= 60) {
      alerts.push(createAlert('highWind', 'High Wind Warning', 
        `Wind speeds of ${Math.round(windSpeed)} km/h with gusts to ${Math.round(gusts || windSpeed)} km/h.`, SEVERITY.WARNING));
    } else if (windSpeed >= 40) {
      alerts.push(createAlert('highWind', 'Wind Advisory', 
        `Wind speeds of ${Math.round(windSpeed)} km/h — secure loose objects.`, SEVERITY.ADVISORY));
    }
  }

  // Heavy Rain
  if (types.heavyRain !== false) {
    const precip = current.precipitation;
    if (precip >= 20) {
      alerts.push(createAlert('heavyRain', 'Heavy Rain Warning', 
        `Heavy rainfall of ${precip} mm/hr — flooding possible.`, SEVERITY.WARNING));
    } else if (precip >= 10) {
      alerts.push(createAlert('heavyRain', 'Rain Advisory', 
        `Precipitation at ${precip} mm/hr — carry an umbrella.`, SEVERITY.ADVISORY));
    }
  }

  // Snow
  if (types.snow !== false) {
    const snowfall = current.snowfall;
    if (snowfall >= 10) {
      alerts.push(createAlert('snow', 'Heavy Snow Warning', 
        `Snowfall of ${snowfall} cm — travel may be hazardous.`, SEVERITY.WARNING));
    } else if (snowfall > 0) {
      alerts.push(createAlert('snow', 'Snow Advisory', 
        `Snowfall expected — drive carefully.`, SEVERITY.ADVISORY));
    }
  }

  // Thunderstorm
  if (types.thunderstorm !== false) {
    const code = current.weather_code;
    if (code >= 95) {
      const severity = code >= 96 ? SEVERITY.WARNING : SEVERITY.WATCH;
      alerts.push(createAlert('thunderstorm', 'Thunderstorm Alert', 
        `Active thunderstorm${code >= 96 ? ' with hail' : ''} — seek shelter immediately.`, severity));
    }
  }

  // Low Visibility — check hourly if available
  if (types.lowVisibility !== false && hourly?.visibility) {
    const currentHour = new Date().getHours();
    const vis = hourly.visibility[currentHour];
    if (vis != null && vis < 1000) {
      alerts.push(createAlert('lowVisibility', 'Low Visibility Warning', 
        `Visibility reduced to ${(vis / 1000).toFixed(1)} km — fog or mist conditions.`, SEVERITY.WARNING));
    } else if (vis != null && vis < 3000) {
      alerts.push(createAlert('lowVisibility', 'Reduced Visibility Advisory', 
        `Visibility at ${(vis / 1000).toFixed(1)} km — drive with caution.`, SEVERITY.ADVISORY));
    }
  }

  // High UV
  if (types.highUV !== false && daily?.uv_index_max?.[0]) {
    const uv = daily.uv_index_max[0];
    if (uv >= 11) {
      alerts.push(createAlert('highUV', 'Extreme UV Alert', 
        `UV Index at ${uv} — avoid sun exposure.`, SEVERITY.EXTREME));
    } else if (uv >= 8) {
      alerts.push(createAlert('highUV', 'High UV Warning', 
        `UV Index at ${uv} — apply sunscreen, wear protection.`, SEVERITY.WARNING));
    }
  }

  // Sort by priority (highest first)
  alerts.sort((a, b) => b.severity.priority - a.severity.priority);
  return alerts;
}

function createAlert(type, title, description, severity) {
  return {
    id: `${type}_${Date.now()}`,
    type,
    title,
    description,
    severity,
    safetyTips: SAFETY_TIPS[type] || [],
    timestamp: new Date().toISOString(),
  };
}

export function sendBrowserNotification(alert) {
  if (!('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  new Notification(alert.title, {
    body: alert.description,
    icon: '🌦️',
    tag: alert.type, // Prevents duplicates
  });
}

export function requestNotificationPermission() {
  if (!('Notification' in window)) return Promise.resolve('denied');
  return Notification.requestPermission();
}

export { SEVERITY, SAFETY_TIPS };
