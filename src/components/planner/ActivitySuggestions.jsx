import { useWeather } from '../../contexts/WeatherContext';
import { getActivitySuggestions } from '../../services/activityEngine';
import { Sparkles } from 'lucide-react';

export default function ActivitySuggestions() {
  const { weatherData } = useWeather();
  const suggestions = getActivitySuggestions(weatherData);

  if (suggestions.length === 0) return null;

  const categoryColors = {
    outdoor: '#4ade80',
    indoor: '#60a5fa',
    exercise: '#f472b6',
    social: '#fbbf24',
  };

  return (
    <div className="activity-suggestions">
      <div className="section-header">
        <Sparkles size={20} />
        <h3>Suggested Activities</h3>
      </div>
      <div className="activity-grid">
        {suggestions.map((activity, i) => (
          <div key={i} className="activity-card glass-card">
            <span className="activity-emoji">{activity.icon}</span>
            <div className="activity-info">
              <h4>{activity.name}</h4>
              <p>{activity.description}</p>
              <span
                className="activity-badge"
                style={{ background: categoryColors[activity.category] + '22', color: categoryColors[activity.category] }}
              >
                {activity.category}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
