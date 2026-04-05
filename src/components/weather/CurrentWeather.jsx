import { useWeather } from '../../contexts/WeatherContext';
import { getWeatherInfo, isNightTime, formatTemp, formatWindSpeed, getWindDirection, getWeatherGradient } from '../../services/weatherUtils';
import * as Icons from 'lucide-react';

export default function CurrentWeather() {
  const { weatherData, location, preferences, loading, error } = useWeather();

  if (loading) {
    return (
      <div className="current-weather-skeleton">
        <div className="skeleton-circle" />
        <div className="skeleton-line skeleton-lg" />
        <div className="skeleton-line skeleton-sm" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="current-weather-error glass-card">
        <Icons.CloudOff size={48} />
        <h3>Unable to Load Weather</h3>
        <p>{error}</p>
      </div>
    );
  }

  if (!weatherData?.current) return null;

  const current = weatherData.current;
  const daily = weatherData.daily;
  const unit = preferences.temperatureUnit;
  const isNight = !current.is_day;
  const weatherInfo = getWeatherInfo(current.weather_code);
  const iconName = isNight ? weatherInfo.night_icon : weatherInfo.icon;
  const WeatherIcon = Icons[iconName] || Icons.Cloud;
  const gradient = getWeatherGradient(current.weather_code, isNight);

  const sunrise = daily?.sunrise?.[0] || '';
  const sunset = daily?.sunset?.[0] || '';
  const sunriseTime = sunrise ? new Date(sunrise).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '--';
  const sunsetTime = sunset ? new Date(sunset).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : '--';

  return (
    <div className="current-weather" style={{ background: gradient }}>
      <div className="current-weather-overlay" />
      <div className="current-weather-content">
        <div className="current-weather-location">
          <Icons.MapPin size={16} />
          <span>{location?.name || 'Unknown'}</span>
          {location?.country && <span className="current-weather-country">, {location.country}</span>}
        </div>

        <div className="current-weather-main">
          <div className="current-weather-temp-group">
            <span className="current-weather-temp">{formatTemp(current.temperature_2m, unit)}</span>
            <div className="current-weather-condition">
              <WeatherIcon size={32} className="weather-icon-animate" />
              <span>{weatherInfo.description}</span>
            </div>
            <div className="current-weather-feels">
              Feels like {formatTemp(current.apparent_temperature, unit)}
            </div>
          </div>

          <div className="current-weather-icon-large">
            <WeatherIcon size={100} className="weather-icon-animate weather-icon-hero" />
          </div>
        </div>

        <div className="current-weather-range">
          {daily?.temperature_2m_max?.[0] != null && (
            <>
              <span className="temp-high">
                <Icons.ArrowUp size={14} /> {formatTemp(daily.temperature_2m_max[0], unit)}
              </span>
              <span className="temp-low">
                <Icons.ArrowDown size={14} /> {formatTemp(daily.temperature_2m_min[0], unit)}
              </span>
            </>
          )}
        </div>

        <div className="current-weather-stats">
          <div className="stat">
            <Icons.Droplets size={18} />
            <span className="stat-value">{current.relative_humidity_2m}%</span>
            <span className="stat-label">Humidity</span>
          </div>
          <div className="stat">
            <Icons.Wind size={18} />
            <span className="stat-value">{formatWindSpeed(current.wind_speed_10m, unit)}</span>
            <span className="stat-label">{getWindDirection(current.wind_direction_10m)}</span>
          </div>
          <div className="stat">
            <Icons.Gauge size={18} />
            <span className="stat-value">{Math.round(current.pressure_msl)} hPa</span>
            <span className="stat-label">Pressure</span>
          </div>
          <div className="stat">
            <Icons.Sunrise size={18} />
            <span className="stat-value">{sunriseTime}</span>
            <span className="stat-label">Sunrise</span>
          </div>
          <div className="stat">
            <Icons.Sunset size={18} />
            <span className="stat-value">{sunsetTime}</span>
            <span className="stat-label">Sunset</span>
          </div>
          <div className="stat">
            <Icons.Cloud size={18} />
            <span className="stat-value">{current.cloud_cover}%</span>
            <span className="stat-label">Clouds</span>
          </div>
        </div>
      </div>
    </div>
  );
}
