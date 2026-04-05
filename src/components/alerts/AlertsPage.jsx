import { useState } from 'react';
import { useWeather } from '../../contexts/WeatherContext';
import AlertCard from './AlertCard';
import AlertPreferences from './AlertPreferences';
import { ShieldAlert, Filter, Settings, ShieldCheck } from 'lucide-react';

export default function AlertsPage() {
  const { alerts } = useWeather();
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [showPreferences, setShowPreferences] = useState(false);

  const filteredAlerts = filterSeverity === 'all'
    ? alerts
    : alerts.filter(a => a.severity.level === filterSeverity);

  const severityOptions = [
    { value: 'all', label: 'All' },
    { value: 'advisory', label: 'Advisory', color: '#fbbf24' },
    { value: 'watch', label: 'Watch', color: '#fb923c' },
    { value: 'warning', label: 'Warning', color: '#ef4444' },
    { value: 'extreme', label: 'Extreme', color: '#7c3aed' },
  ];

  return (
    <div className="alerts-page">
      <div className="section-header">
        <ShieldAlert size={20} />
        <h3>Weather Alerts</h3>
        <button className="btn-icon" onClick={() => setShowPreferences(true)} aria-label="Alert settings">
          <Settings size={18} />
        </button>
      </div>

      <div className="alerts-filters">
        <Filter size={16} />
        {severityOptions.map(opt => (
          <button
            key={opt.value}
            className={`filter-chip ${filterSeverity === opt.value ? 'filter-chip-active' : ''}`}
            onClick={() => setFilterSeverity(opt.value)}
            style={opt.color && filterSeverity === opt.value ? { borderColor: opt.color, color: opt.color } : undefined}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {filteredAlerts.length === 0 ? (
        <div className="alerts-empty glass-card">
          <ShieldCheck size={48} />
          <h4>No Active Alerts</h4>
          <p>
            {alerts.length === 0
              ? 'All clear! No severe weather conditions detected for your area.'
              : 'No alerts match the selected filter.'}
          </p>
        </div>
      ) : (
        <div className="alerts-list">
          {filteredAlerts.map(alert => (
            <AlertCard key={alert.id} alert={alert} />
          ))}
        </div>
      )}

      {showPreferences && (
        <AlertPreferences onClose={() => setShowPreferences(false)} />
      )}
    </div>
  );
}
