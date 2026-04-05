import { useState } from 'react';
import { getAlertPreferences, saveAlertPreferences } from '../../services/storageService';
import { requestNotificationPermission } from '../../services/alertEngine';
import { X, Bell, BellOff, Shield } from 'lucide-react';

export default function AlertPreferences({ onClose }) {
  const [prefs, setPrefs] = useState(getAlertPreferences());
  const [notifStatus, setNotifStatus] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'denied'
  );

  function toggleType(type) {
    const updated = {
      ...prefs,
      types: { ...prefs.types, [type]: !prefs.types[type] },
    };
    setPrefs(updated);
    saveAlertPreferences(updated);
  }

  function toggleEnabled() {
    const updated = { ...prefs, enabled: !prefs.enabled };
    setPrefs(updated);
    saveAlertPreferences(updated);
  }

  async function handleNotificationToggle() {
    if (prefs.browserNotifications) {
      const updated = { ...prefs, browserNotifications: false };
      setPrefs(updated);
      saveAlertPreferences(updated);
    } else {
      const permission = await requestNotificationPermission();
      setNotifStatus(permission);
      if (permission === 'granted') {
        const updated = { ...prefs, browserNotifications: true };
        setPrefs(updated);
        saveAlertPreferences(updated);
      }
    }
  }

  const alertTypes = [
    { key: 'extremeHeat', label: 'Extreme Heat', emoji: '🌡️' },
    { key: 'extremeCold', label: 'Extreme Cold', emoji: '🥶' },
    { key: 'highWind', label: 'High Wind', emoji: '💨' },
    { key: 'heavyRain', label: 'Heavy Rain', emoji: '🌧️' },
    { key: 'snow', label: 'Snow', emoji: '❄️' },
    { key: 'thunderstorm', label: 'Thunderstorm', emoji: '⛈️' },
    { key: 'lowVisibility', label: 'Low Visibility', emoji: '🌫️' },
    { key: 'highUV', label: 'High UV Index', emoji: '☀️' },
  ];

  return (
    <div className="alert-prefs-overlay" onClick={onClose}>
      <div className="alert-prefs-modal glass-card" onClick={e => e.stopPropagation()}>
        <div className="alert-prefs-header">
          <Shield size={20} />
          <h3>Alert Preferences</h3>
          <button className="btn-icon" onClick={onClose}><X size={18} /></button>
        </div>

        <div className="alert-prefs-section">
          <div className="alert-pref-toggle">
            <div className="alert-pref-info">
              <span className="alert-pref-label">Enable Alerts</span>
              <span className="alert-pref-desc">Show weather alerts when conditions are severe</span>
            </div>
            <label className="toggle-switch">
              <input type="checkbox" checked={prefs.enabled} onChange={toggleEnabled} />
              <span className="toggle-slider" />
            </label>
          </div>

          <div className="alert-pref-toggle">
            <div className="alert-pref-info">
              <span className="alert-pref-label">
                {prefs.browserNotifications ? <Bell size={16} /> : <BellOff size={16} />}
                Browser Notifications
              </span>
              <span className="alert-pref-desc">
                {notifStatus === 'denied'
                  ? 'Notifications blocked — update browser settings'
                  : 'Receive push notifications for severe weather'}
              </span>
            </div>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={prefs.browserNotifications}
                onChange={handleNotificationToggle}
                disabled={notifStatus === 'denied'}
              />
              <span className="toggle-slider" />
            </label>
          </div>
        </div>

        <div className="alert-prefs-section">
          <h4>Alert Types</h4>
          {alertTypes.map(({ key, label, emoji }) => (
            <div key={key} className="alert-pref-toggle">
              <div className="alert-pref-info">
                <span className="alert-pref-label">{emoji} {label}</span>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={prefs.types[key] !== false}
                  onChange={() => toggleType(key)}
                  disabled={!prefs.enabled}
                />
                <span className="toggle-slider" />
              </label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
