import { useWeather } from '../../contexts/WeatherContext';
import { X, Thermometer, Palette, Info } from 'lucide-react';

export default function SettingsPanel({ onClose }) {
  const { preferences, updatePreferences } = useWeather();

  return (
    <div className="settings-overlay" onClick={onClose}>
      <div className="settings-panel glass-card" onClick={e => e.stopPropagation()}>
        <div className="settings-header">
          <h3>Settings</h3>
          <button className="btn-icon" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="settings-section">
          <h4><Thermometer size={16} /> Temperature Unit</h4>
          <div className="settings-toggle-group">
            <button
              className={`settings-option ${preferences.temperatureUnit === 'celsius' ? 'active' : ''}`}
              onClick={() => updatePreferences({ temperatureUnit: 'celsius' })}
            >
              °C (Celsius)
            </button>
            <button
              className={`settings-option ${preferences.temperatureUnit === 'fahrenheit' ? 'active' : ''}`}
              onClick={() => updatePreferences({ temperatureUnit: 'fahrenheit' })}
            >
              °F (Fahrenheit)
            </button>
          </div>
        </div>

        <div className="settings-section">
          <h4><Palette size={16} /> Theme</h4>
          <div className="settings-toggle-group">
            {['auto', 'light', 'dark'].map(theme => (
              <button
                key={theme}
                className={`settings-option ${preferences.theme === theme ? 'active' : ''}`}
                onClick={() => updatePreferences({ theme })}
              >
                {theme.charAt(0).toUpperCase() + theme.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="settings-section settings-about">
          <h4><Info size={16} /> About</h4>
          <p>WeatherVue — Premium Weather Application</p>
          <p className="settings-credits">
            Powered by <a href="https://open-meteo.com" target="_blank" rel="noopener noreferrer">Open-Meteo</a> • 
            Radar by <a href="https://www.rainviewer.com" target="_blank" rel="noopener noreferrer">RainViewer</a> • 
            Maps by <a href="https://leafletjs.com" target="_blank" rel="noopener noreferrer">Leaflet</a>
          </p>
        </div>
      </div>
    </div>
  );
}
