import { useWeather } from '../../contexts/WeatherContext';
import { Home, ShieldAlert, CalendarDays, Map, TrendingUp, Bookmark } from 'lucide-react';

const tabs = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'alerts', label: 'Alerts', icon: ShieldAlert },
  { id: 'planner', label: 'Planner', icon: CalendarDays },
  { id: 'radar', label: 'Radar', icon: Map },
  { id: 'trends', label: 'Trends', icon: TrendingUp },
  { id: 'saved', label: 'Saved', icon: Bookmark },
];

export default function Navigation() {
  const { activeTab, setActiveTab, alerts } = useWeather();

  return (
    <nav className="app-nav">
      {tabs.map(tab => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        const hasAlert = tab.id === 'alerts' && alerts.length > 0;

        return (
          <button
            key={tab.id}
            className={`nav-tab ${isActive ? 'nav-tab-active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
            aria-label={tab.label}
          >
            <div className="nav-tab-icon-wrapper">
              <Icon size={20} />
              {hasAlert && <span className="nav-alert-badge">{alerts.length}</span>}
            </div>
            <span className="nav-tab-label">{tab.label}</span>
            {isActive && <div className="nav-tab-indicator" />}
          </button>
        );
      })}
    </nav>
  );
}
