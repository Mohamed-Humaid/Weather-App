import { useWeather } from '../../contexts/WeatherContext';
import { getWeatherInfo, formatTemp, formatHour } from '../../services/weatherUtils';
import * as Icons from 'lucide-react';

export default function HourlyForecast() {
  const { weatherData, preferences } = useWeather();

  if (!weatherData?.hourly) return null;

  const hourly = weatherData.hourly;
  const now = new Date();
  const currentHourIndex = now.getHours();
  const unit = preferences.temperatureUnit;

  // Get next 24 hours
  const hours = [];
  for (let i = currentHourIndex; i < currentHourIndex + 24 && i < hourly.time.length; i++) {
    const weatherInfo = getWeatherInfo(hourly.weather_code[i]);
    const isDay = hourly.is_day?.[i];
    const iconName = isDay ? weatherInfo.icon : weatherInfo.night_icon;
    const IconComponent = Icons[iconName] || Icons.Cloud;

    hours.push({
      time: hourly.time[i],
      temp: hourly.temperature_2m[i],
      code: hourly.weather_code[i],
      precipProb: hourly.precipitation_probability?.[i] || 0,
      precip: hourly.precipitation?.[i] || 0,
      icon: IconComponent,
      isNow: i === currentHourIndex,
      windSpeed: hourly.wind_speed_10m?.[i],
    });
  }

  return (
    <div className="hourly-forecast">
      <div className="section-header">
        <Icons.Clock size={20} />
        <h3>Hourly Forecast</h3>
      </div>
      <div className="hourly-scroll">
        {hours.map((hour, idx) => (
          <div 
            key={idx} 
            className={`hourly-card glass-card ${hour.isNow ? 'hourly-card-now' : ''}`}
          >
            <span className="hourly-time">
              {hour.isNow ? 'Now' : formatHour(hour.time)}
            </span>
            <hour.icon size={24} className="hourly-icon" />
            <span className="hourly-temp">{formatTemp(hour.temp, unit)}</span>
            {hour.precipProb > 0 && (
              <span className="hourly-precip">
                <Icons.Droplets size={12} />
                {hour.precipProb}%
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
