import { useWeather } from '../../contexts/WeatherContext';
import { getCommuteAdvice } from '../../services/activityEngine';
import { Car, AlertTriangle, Route, CheckCircle2 } from 'lucide-react';

export default function CommuteAdvice() {
  const { weatherData } = useWeather();
  const { rating, advice, alternatives } = getCommuteAdvice(weatherData);

  const ratingInfo = {
    good: { color: '#4ade80', label: 'Good', icon: CheckCircle2 },
    fair: { color: '#fbbf24', label: 'Fair', icon: AlertTriangle },
    poor: { color: '#ef4444', label: 'Poor', icon: AlertTriangle },
    unknown: { color: '#94a3b8', label: 'Unknown', icon: Car },
  };

  const info = ratingInfo[rating] || ratingInfo.unknown;
  const StatusIcon = info.icon;

  return (
    <div className="commute-advice">
      <div className="section-header">
        <Car size={20} />
        <h3>Commute Conditions</h3>
        <span className="commute-rating" style={{ background: info.color + '22', color: info.color }}>
          <StatusIcon size={14} />
          {info.label}
        </span>
      </div>

      <div className="commute-content glass-card">
        <div className="commute-advice-list">
          {advice.map((item, i) => (
            <p key={i} className="commute-advice-item">{item}</p>
          ))}
        </div>

        {alternatives.length > 0 && (
          <div className="commute-alternatives">
            <div className="commute-alt-header">
              <Route size={14} />
              <span>Alternatives</span>
            </div>
            {alternatives.map((alt, i) => (
              <p key={i} className="commute-alt-item">{alt}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
