import { useState } from 'react';
import { ChevronDown, AlertTriangle, AlertCircle, ShieldAlert, Zap, ShieldCheck } from 'lucide-react';

const severityIcons = {
  advisory: AlertCircle,
  watch: AlertTriangle,
  warning: ShieldAlert,
  extreme: Zap,
};

export default function AlertCard({ alert }) {
  const [expanded, setExpanded] = useState(false);
  const Icon = severityIcons[alert.severity.level] || AlertCircle;

  return (
    <div
      className={`alert-card glass-card alert-${alert.severity.level}`}
      style={{ borderLeftColor: alert.severity.color }}
    >
      <div className="alert-card-header" onClick={() => setExpanded(!expanded)}>
        <div className="alert-card-badge" style={{ background: alert.severity.color }}>
          <Icon size={16} />
          <span>{alert.severity.label}</span>
        </div>
        <div className="alert-card-title">
          <h4>{alert.title}</h4>
          <p>{alert.description}</p>
        </div>
        <ChevronDown
          size={18}
          className={`alert-expand-icon ${expanded ? 'rotated' : ''}`}
        />
      </div>

      {expanded && alert.safetyTips.length > 0 && (
        <div className="alert-card-tips">
          <div className="alert-tips-header">
            <ShieldCheck size={16} />
            <span>Safety Recommendations</span>
          </div>
          <ul>
            {alert.safetyTips.map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="alert-card-time">
        {new Date(alert.timestamp).toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
        })}
      </div>
    </div>
  );
}
