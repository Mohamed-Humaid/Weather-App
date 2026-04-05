import { useWeather } from '../../contexts/WeatherContext';
import ActivitySuggestions from './ActivitySuggestions';
import CommuteAdvice from './CommuteAdvice';
import { getDailyPlan } from '../../services/activityEngine';
import { getWeatherInfo, formatTemp } from '../../services/weatherUtils';
import * as Icons from 'lucide-react';

export default function PlannerPage() {
  const { weatherData, preferences, refreshWeather, loading } = useWeather();

  const plan = getDailyPlan(weatherData);

  return (
    <div className="planner-page">
      <div className="section-header">
        <Icons.CalendarDays size={20} />
        <h3>Daily Planner</h3>
        <button className="btn-icon" onClick={refreshWeather} disabled={loading} aria-label="Refresh">
          <Icons.RefreshCw size={18} className={loading ? 'search-spinner' : ''} />
        </button>
      </div>

      {/* Daily timeline */}
      {plan.length > 0 && (
        <div className="planner-timeline">
          {plan.map((block, i) => {
            const weatherInfo = getWeatherInfo(block.dominantCode);
            const IconComponent = Icons[weatherInfo.icon] || Icons.Cloud;
            return (
              <div key={i} className="planner-block glass-card">
                <div className="planner-block-header">
                  <span className="planner-block-icon">{block.icon}</span>
                  <span className="planner-block-label">{block.label}</span>
                </div>
                <div className="planner-block-weather">
                  <IconComponent size={24} />
                  <span className="planner-block-temp">
                    {formatTemp(block.avgTemp, preferences.temperatureUnit)}
                  </span>
                </div>
                <div className="planner-block-info">
                  <span>{weatherInfo.description}</span>
                  {block.maxPrecipProb > 0 && (
                    <span className="planner-block-precip">
                      <Icons.Droplets size={12} /> {block.maxPrecipProb}%
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CommuteAdvice />
      <ActivitySuggestions />
    </div>
  );
}
