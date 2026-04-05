import { useState, useEffect } from 'react';
import { WeatherProvider, useWeather } from './contexts/WeatherContext';
import Header from './components/layout/Header';
import Navigation from './components/layout/Navigation';
import SettingsPanel from './components/layout/SettingsPanel';
import CurrentWeather from './components/weather/CurrentWeather';
import HourlyForecast from './components/weather/HourlyForecast';
import WeeklyForecast from './components/weather/WeeklyForecast';
import WeatherDetails from './components/weather/WeatherDetails';
import AlertsPage from './components/alerts/AlertsPage';
import PlannerPage from './components/planner/PlannerPage';
import RadarMap from './components/visual/RadarMap';
import WeatherTrends from './components/visual/WeatherTrends';
import HistoricalWeather from './components/visual/HistoricalWeather';
import SavedLocations from './components/location/SavedLocations';
import './App.css';

function AppContent() {
  const { activeTab, preferences } = useWeather();
  const [showSettings, setShowSettings] = useState(false);

  // Apply theme
  useEffect(() => {
    const root = document.documentElement;
    if (preferences.theme === 'auto') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', preferences.theme);
    }
  }, [preferences.theme]);

  function renderTab() {
    switch (activeTab) {
      case 'home':
        return (
          <div className="home-tab">
            <CurrentWeather />
            <HourlyForecast />
            <WeeklyForecast />
            <WeatherDetails />
          </div>
        );
      case 'alerts':
        return <AlertsPage />;
      case 'planner':
        return <PlannerPage />;
      case 'radar':
        return <RadarMap />;
      case 'trends':
        return (
          <div className="trends-tab">
            <WeatherTrends />
            <HistoricalWeather />
          </div>
        );
      case 'saved':
        return <SavedLocations />;
      default:
        return null;
    }
  }

  return (
    <div className="app">
      <Header onOpenSettings={() => setShowSettings(true)} />
      <main className="app-main">
        {renderTab()}
      </main>
      <Navigation />
      {showSettings && <SettingsPanel onClose={() => setShowSettings(false)} />}
    </div>
  );
}

export default function App() {
  return (
    <WeatherProvider>
      <AppContent />
    </WeatherProvider>
  );
}
