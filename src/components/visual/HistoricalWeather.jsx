import { useState } from 'react';
import { useWeather } from '../../contexts/WeatherContext';
import { fetchArchiveWeather } from '../../services/weatherApi';
import { getWeatherInfo, formatTemp, formatDateShort } from '../../services/weatherUtils';
import * as Icons from 'lucide-react';

export default function HistoricalWeather() {
  const { location, preferences } = useWeather();
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().split('T')[0];
  });
  const [historicalData, setHistoricalData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleFetch() {
    if (!location) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchArchiveWeather(
        location.latitude,
        location.longitude,
        startDate,
        endDate,
        preferences.temperatureUnit
      );
      setHistoricalData(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch historical data');
    } finally {
      setLoading(false);
    }
  }

  const unit = preferences.temperatureUnit;

  return (
    <div className="historical-weather">
      <div className="section-header">
        <Icons.History size={20} />
        <h3>Historical Weather</h3>
      </div>

      <div className="historical-controls glass-card">
        <div className="historical-date-picker">
          <div className="date-field">
            <label>From</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              max={endDate}
            />
          </div>
          <div className="date-field">
            <label>To</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              min={startDate}
              max={new Date().toISOString().split('T')[0]}
            />
          </div>
          <button className="btn-primary" onClick={handleFetch} disabled={loading}>
            {loading ? (
              <Icons.Loader size={16} className="search-spinner" />
            ) : (
              <>
                <Icons.Search size={16} />
                Fetch Data
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="historical-error glass-card">
          <Icons.AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {historicalData?.daily && (
        <div className="historical-results">
          {historicalData.daily.time.map((date, i) => {
            const weatherInfo = getWeatherInfo(historicalData.daily.weather_code[i]);
            const IconComponent = Icons[weatherInfo.icon] || Icons.Cloud;
            return (
              <div key={i} className="historical-day glass-card">
                <div className="historical-day-date">
                  <span>{formatDateShort(new Date(date))}</span>
                  <span className="historical-day-year">{new Date(date).getFullYear()}</span>
                </div>
                <IconComponent size={22} />
                <span className="historical-day-desc">{weatherInfo.description}</span>
                <div className="historical-day-temps">
                  <span className="temp-high">
                    <Icons.ArrowUp size={12} />
                    {formatTemp(historicalData.daily.temperature_2m_max[i], unit)}
                  </span>
                  <span className="temp-low">
                    <Icons.ArrowDown size={12} />
                    {formatTemp(historicalData.daily.temperature_2m_min[i], unit)}
                  </span>
                </div>
                {historicalData.daily.precipitation_sum?.[i] > 0 && (
                  <span className="historical-day-precip">
                    <Icons.Droplets size={12} />
                    {historicalData.daily.precipitation_sum[i]} mm
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
