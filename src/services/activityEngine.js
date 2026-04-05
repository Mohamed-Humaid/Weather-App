// Activity suggestion engine — weather-based recommendations

const ACTIVITIES = {
  outdoor_warm: [
    { name: 'Go for a Hike', icon: '🥾', category: 'outdoor', description: 'Perfect weather for exploring trails and nature paths.' },
    { name: 'Cycling', icon: '🚴', category: 'outdoor', description: 'Great conditions for a bike ride through the city or countryside.' },
    { name: 'Picnic in the Park', icon: '🧺', category: 'outdoor', description: 'Pack some food and enjoy a relaxing outdoor meal.' },
    { name: 'Swimming', icon: '🏊', category: 'outdoor', description: 'Cool off at the pool or beach on this warm day.' },
    { name: 'Outdoor Photography', icon: '📸', category: 'outdoor', description: 'Beautiful light for capturing stunning photos outdoors.' },
    { name: 'Gardening', icon: '🌱', category: 'outdoor', description: 'Ideal conditions for tending to your garden.' },
  ],
  outdoor_mild: [
    { name: 'Walking Tour', icon: '🚶', category: 'outdoor', description: 'Comfortable weather for a leisurely walk around town.' },
    { name: 'Jogging', icon: '🏃', category: 'exercise', description: 'Cool enough for a refreshing run outdoors.' },
    { name: 'Visit a Farmers Market', icon: '🛒', category: 'social', description: 'Explore local produce and artisan goods.' },
    { name: 'Outdoor Yoga', icon: '🧘', category: 'exercise', description: 'Find peace with yoga in the fresh air.' },
    { name: 'Bird Watching', icon: '🐦', category: 'outdoor', description: 'Mild weather perfect for spotting local wildlife.' },
  ],
  indoor_rain: [
    { name: 'Visit a Museum', icon: '🏛️', category: 'indoor', description: 'Explore art, history, or science exhibitions.' },
    { name: 'Movie Marathon', icon: '🎬', category: 'indoor', description: 'Cozy up and enjoy your favorite films at home.' },
    { name: 'Cook a New Recipe', icon: '🍳', category: 'indoor', description: 'Try something new in the kitchen while it rains outside.' },
    { name: 'Read a Book', icon: '📚', category: 'indoor', description: 'Perfect weather to dive into a good book with hot tea.' },
    { name: 'Board Game Night', icon: '🎲', category: 'social', description: 'Gather friends or family for some competitive fun.' },
    { name: 'Indoor Workout', icon: '💪', category: 'exercise', description: 'Stay active with a home workout routine.' },
  ],
  cold_weather: [
    { name: 'Hot Chocolate Café', icon: '☕', category: 'social', description: 'Warm up with a delicious hot drink at a cozy café.' },
    { name: 'Indoor Rock Climbing', icon: '🧗', category: 'exercise', description: 'Challenge yourself at an indoor climbing gym.' },
    { name: 'Visit a Spa', icon: '♨️', category: 'indoor', description: 'Relax and warm up with a spa day.' },
    { name: 'Baking', icon: '🧁', category: 'indoor', description: 'Bake cookies, bread, or pastries to warm the house.' },
    { name: 'Indoor Swimming', icon: '🏊', category: 'exercise', description: 'Enjoy a heated indoor pool session.' },
  ],
  snow_weather: [
    { name: 'Build a Snowman', icon: '⛄', category: 'outdoor', description: 'Classic winter fun in fresh snow!' },
    { name: 'Sledding', icon: '🛷', category: 'outdoor', description: 'Find a hill and enjoy the thrill of sledding.' },
    { name: 'Skiing or Snowboarding', icon: '⛷️', category: 'outdoor', description: 'Hit the slopes for some winter sports action.' },
    { name: 'Cozy Movie Night', icon: '🎥', category: 'indoor', description: 'Stay in with blankets and your favorite movies.' },
    { name: 'Hot Soup Cook-off', icon: '🍲', category: 'indoor', description: 'Make hearty soup to warm up after the cold.' },
  ],
};

export function getActivitySuggestions(weatherData) {
  if (!weatherData?.current) return [];

  const temp = weatherData.current.temperature_2m;
  const code = weatherData.current.weather_code;
  const windSpeed = weatherData.current.wind_speed_10m;

  let pool = [];

  // Snow conditions
  if (code >= 71 && code <= 77 || code >= 85 && code <= 86) {
    pool = [...ACTIVITIES.snow_weather];
  }
  // Rain conditions
  else if (code >= 51 && code <= 67 || code >= 80 && code <= 82 || code >= 95) {
    pool = [...ACTIVITIES.indoor_rain];
  }
  // Cold
  else if (temp < 10) {
    pool = [...ACTIVITIES.cold_weather];
  }
  // Warm and clear
  else if (temp >= 25 && code <= 3) {
    pool = [...ACTIVITIES.outdoor_warm];
  }
  // Mild
  else {
    pool = [...ACTIVITIES.outdoor_mild];
  }

  // If windy, add indoor suggestions
  if (windSpeed > 40) {
    pool = pool.filter(a => a.category !== 'outdoor');
    pool.push(...ACTIVITIES.indoor_rain.slice(0, 2));
  }

  // Return at least 3, shuffle for variety
  const shuffled = pool.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.max(4, Math.min(shuffled.length, 6)));
}

// Commute advice
export function getCommuteAdvice(weatherData) {
  if (!weatherData?.current) return { rating: 'unknown', advice: [], alternatives: [] };

  const current = weatherData.current;
  const temp = current.temperature_2m;
  const code = current.weather_code;
  const windSpeed = current.wind_speed_10m;
  const precip = current.precipitation;

  const advice = [];
  const alternatives = [];
  let rating = 'good';

  // Rain
  if (precip > 0 || (code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    advice.push('🌧️ Rain expected — carry an umbrella and allow extra travel time.');
    alternatives.push('Consider public transit or carpooling to avoid wet roads.');
    rating = precip > 10 ? 'poor' : 'fair';
  }

  // Snow/Ice
  if (code >= 66 && code <= 77 || code >= 85 && code <= 86) {
    advice.push('❄️ Snow or ice on roads — drive slowly with winter tires.');
    alternatives.push('Work from home if possible, or use public transit.');
    rating = 'poor';
  }

  // Thunderstorm
  if (code >= 95) {
    advice.push('⛈️ Thunderstorm active — delay travel if possible.');
    alternatives.push('Wait for the storm to pass before commuting.');
    rating = 'poor';
  }

  // Strong winds
  if (windSpeed > 50) {
    advice.push(`💨 Strong winds at ${Math.round(windSpeed)} km/h — use caution on bridges and open roads.`);
    alternatives.push('Avoid cycling or walking in exposed areas.');
    rating = rating === 'poor' ? 'poor' : 'fair';
  }

  // Temperature warnings
  if (temp > 35) {
    advice.push('🌡️ Extreme heat — ensure your vehicle has working AC and stay hydrated.');
  } else if (temp < -5) {
    advice.push('🥶 Very cold — warm up your vehicle before driving and dress warmly.');
  }

  // Fog
  if (code === 45 || code === 48) {
    advice.push('🌫️ Foggy conditions — use low-beam headlights and drive slowly.');
    rating = rating === 'poor' ? 'poor' : 'fair';
  }

  if (advice.length === 0) {
    advice.push('✅ Good conditions for commuting — enjoy your trip!');
  }

  return { rating, advice, alternatives };
}

// Get daily planner overview
export function getDailyPlan(weatherData) {
  if (!weatherData?.hourly) return [];

  const now = new Date();
  const currentHour = now.getHours();
  const plan = [];

  const timeBlocks = [
    { label: 'Morning', start: 6, end: 12, icon: '🌅' },
    { label: 'Afternoon', start: 12, end: 17, icon: '☀️' },
    { label: 'Evening', start: 17, end: 21, icon: '🌆' },
    { label: 'Night', start: 21, end: 24, icon: '🌙' },
  ];

  for (const block of timeBlocks) {
    if (block.end <= currentHour) continue;

    const hourIndices = [];
    for (let h = Math.max(block.start, currentHour); h < block.end; h++) {
      hourIndices.push(h);
    }

    if (hourIndices.length === 0) continue;

    const temps = hourIndices.map(i => weatherData.hourly.temperature_2m[i]).filter(Boolean);
    const codes = hourIndices.map(i => weatherData.hourly.weather_code[i]).filter(x => x != null);
    const precipProbs = hourIndices.map(i => weatherData.hourly.precipitation_probability?.[i]).filter(x => x != null);

    plan.push({
      ...block,
      avgTemp: temps.length ? Math.round(temps.reduce((a, b) => a + b, 0) / temps.length) : null,
      dominantCode: codes.length ? mode(codes) : 0,
      maxPrecipProb: precipProbs.length ? Math.max(...precipProbs) : 0,
    });
  }

  return plan;
}

function mode(arr) {
  const freq = {};
  let maxFreq = 0;
  let result = arr[0];
  for (const val of arr) {
    freq[val] = (freq[val] || 0) + 1;
    if (freq[val] > maxFreq) {
      maxFreq = freq[val];
      result = val;
    }
  }
  return result;
}
