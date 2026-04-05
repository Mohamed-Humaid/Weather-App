import { useState } from 'react';
import { useWeather } from '../../contexts/WeatherContext';
import { getWeatherInfo, formatTemp, formatDay, formatWindSpeed, getWindDirection } from '../../services/weatherUtils';
import * as Icons from 'lucide-react';

export default function WeeklyForecast() {
  const { weatherData, preferences } = useWeather();
  const [expandedDay, setExpandedDay] = useState(null);

  if (!weatherData?.daily) return null;

  const daily = weatherData.daily;
  const unit = preferences.temperatureUnit;

  // Find global min/max for temperature bar scaling
  const allMin = Math.min(...daily.temperature_2m_min);
  const allMax = Math.max(...daily.temperature_2m_max);
  const range = allMax - allMin || 1;

  const days = daily.time.map((time, i) => {
    const weatherInfo = getWeatherInfo(daily.weather_code[i]);
    const IconComponent = Icons[weatherInfo.icon] || Icons.Cloud;
    return {
      time,
      code: daily.weather_code[i],
      tempMax: daily.temperature_2m_max[i],
      tempMin: daily.temperature_2m_min[i],
      precipSum: daily.precipitation_sum?.[i],
      precipProb: daily.precipitation_probability_max?.[i],
      windMax: daily.wind_speed_10m_max?.[i],
      windGusts: daily.wind_gusts_10m_max?.[i],
      windDir: daily.wind_direction_10m_dominant?.[i],
      uv: daily.uv_index_max?.[i],
      sunrise: daily.sunrise?.[i],
      sunset: daily.sunset?.[i],
      icon: IconComponent,
      description: weatherInfo.description,
    };
  });

  return (
    <div className="weekly-forecast">
      <div className="section-header">
        <Icons.Calendar size={20} />
        <h3>7-Day Forecast</h3>
      </div>
      <div className="weekly-list">
        {days.map((day, i) => {
          const isExpanded = expandedDay === i;
          const barLeft = ((day.tempMin - allMin) / range) * 100;
          const barWidth = ((day.tempMax - day.tempMin) / range) * 100;

          return (
            <div
              key={i}
              className={`weekly-day glass-card ${isExpanded ? 'weekly-day-expanded' : ''}`}
              onClick={() => setExpandedDay(isExpanded ? null : i)}
            >
              <div className="weekly-day-main">
                <span className="weekly-day-name">{formatDay(day.time)}</span>
                <day.icon size={22} className="weekly-day-icon" />
                <span className="weekly-day-precip">
                  {day.precipProb > 0 && (
                    <>
                      <Icons.Droplets size={12} />
                      {day.precipProb}%
                    </>
                  )}
                </span>
                <div className="weekly-temp-bar-container">
                  <span className="weekly-temp-low">{formatTemp(day.tempMin, unit)}</span>
                  <div className="weekly-temp-bar-track">
                    <div
                      className="weekly-temp-bar-fill"
                      style={{
                        left: `${barLeft}%`,
                        width: `${Math.max(barWidth, 5)}%`,
                      }}
                    />
                  </div>
                  <span className="weekly-temp-high">{formatTemp(day.tempMax, unit)}</span>
                </div>
                <Icons.ChevronDown 
                  size={16} 
                  className={`weekly-expand-icon ${isExpanded ? 'rotated' : ''}`} 
                />
              </div>

              {isExpanded && (
                <div className="weekly-day-details">
                  <div className="weekly-detail">
                    <Icons.Thermometer size={16} />
                    <span>{day.description}</span>
                  </div>
                  <div className="weekly-detail">
                    <Icons.Wind size={16} />
                    <span>Wind {formatWindSpeed(day.windMax, unit)} {day.windDir ? getWindDirection(day.windDir) : ''}</span>
                  </div>
                  {day.uv != null && (
                    <div className="weekly-detail">
                      <Icons.Sun size={16} />
                      <span>UV Index {Math.round(day.uv)}</span>
                    </div>
                  )}
                  {day.precipSum > 0 && (
                    <div className="weekly-detail">
                      <Icons.CloudRain size={16} />
                      <span>Precipitation {day.precipSum} mm</span>
                    </div>
                  )}
                  {day.sunrise && (
                    <div className="weekly-detail">
                      <Icons.Sunrise size={16} />
                      <span>{new Date(day.sunrise).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</span>
                      <Icons.Sunset size={16} style={{ marginLeft: 12 }} />
                      <span>{new Date(day.sunset).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
