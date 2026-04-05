import { useWeather } from '../../contexts/WeatherContext';
import { getUVDescription, getUVColor, getVisibilityDescription, getHumidityDescription, getPressureDescription, getWindDirection, formatWindSpeed } from '../../services/weatherUtils';
import * as Icons from 'lucide-react';

export default function WeatherDetails() {
  const { weatherData, preferences } = useWeather();

  if (!weatherData?.current || !weatherData?.hourly) return null;

  const current = weatherData.current;
  const hourly = weatherData.hourly;
  const daily = weatherData.daily;
  const unit = preferences.temperatureUnit;
  const currentHour = new Date().getHours();

  const visibility = hourly.visibility?.[currentHour];
  const uvIndex = hourly.uv_index?.[currentHour] ?? daily?.uv_index_max?.[0];

  const details = [
    {
      icon: Icons.Sun,
      label: 'UV Index',
      value: uvIndex != null ? Math.round(uvIndex) : '--',
      description: uvIndex != null ? getUVDescription(uvIndex) : '',
      color: uvIndex != null ? getUVColor(uvIndex) : undefined,
    },
    {
      icon: Icons.Eye,
      label: 'Visibility',
      value: visibility != null ? `${(visibility / 1000).toFixed(1)} km` : '--',
      description: visibility != null ? getVisibilityDescription(visibility) : '',
    },
    {
      icon: Icons.Gauge,
      label: 'Pressure',
      value: `${Math.round(current.pressure_msl)} hPa`,
      description: getPressureDescription(current.pressure_msl),
    },
    {
      icon: Icons.Droplets,
      label: 'Humidity',
      value: `${current.relative_humidity_2m}%`,
      description: getHumidityDescription(current.relative_humidity_2m),
    },
    {
      icon: Icons.Wind,
      label: 'Wind',
      value: formatWindSpeed(current.wind_speed_10m, unit),
      description: `${getWindDirection(current.wind_direction_10m)} · Gusts ${formatWindSpeed(current.wind_gusts_10m, unit)}`,
    },
    {
      icon: Icons.Thermometer,
      label: 'Feels Like',
      value: (() => {
        const diff = current.apparent_temperature - current.temperature_2m;
        if (Math.abs(diff) < 2) return 'Similar';
        return diff > 0 ? 'Warmer' : 'Colder';
      })(),
      description: `${Math.round(current.apparent_temperature)}° actual feel`,
    },
  ];

  return (
    <div className="weather-details">
      <div className="section-header">
        <Icons.LayoutGrid size={20} />
        <h3>Weather Details</h3>
      </div>
      <div className="details-grid">
        {details.map((detail, i) => (
          <div key={i} className="detail-card glass-card">
            <div className="detail-card-header">
              <detail.icon size={16} style={detail.color ? { color: detail.color } : undefined} />
              <span className="detail-card-label">{detail.label}</span>
            </div>
            <span className="detail-card-value" style={detail.color ? { color: detail.color } : undefined}>
              {detail.value}
            </span>
            <span className="detail-card-desc">{detail.description}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
