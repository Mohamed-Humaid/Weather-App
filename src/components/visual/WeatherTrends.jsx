import { useState, useEffect, useRef } from 'react';
import { useWeather } from '../../contexts/WeatherContext';
import { fetchArchiveWeather } from '../../services/weatherApi';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import { TrendingUp, Calendar } from 'lucide-react';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement, BarElement,
  Title, Tooltip, Legend, Filler
);

export default function WeatherTrends() {
  const { weatherData, location, preferences } = useWeather();
  const [timeRange, setTimeRange] = useState('7day');
  const [trendData, setTrendData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchTrend() {
      if (!location) return;

      if (timeRange === '7day' && weatherData?.daily) {
        setTrendData(weatherData.daily);
        return;
      }

      setLoading(true);
      try {
        const end = new Date();
        end.setDate(end.getDate() - 1);
        const start = new Date();
        start.setDate(start.getDate() - (timeRange === '30day' ? 30 : 90));

        const data = await fetchArchiveWeather(
          location.latitude, location.longitude,
          start.toISOString().split('T')[0],
          end.toISOString().split('T')[0],
          preferences.temperatureUnit
        );
        setTrendData(data?.daily || null);
      } catch {
        setTrendData(null);
      } finally {
        setLoading(false);
      }
    }
    fetchTrend();
  }, [timeRange, location, weatherData, preferences.temperatureUnit]);

  if (!trendData) {
    return (
      <div className="weather-trends">
        <div className="section-header">
          <TrendingUp size={20} />
          <h3>Weather Trends</h3>
        </div>
        <div className="trends-loading glass-card">
          {loading ? 'Loading trends...' : 'No trend data available'}
        </div>
      </div>
    );
  }

  const labels = trendData.time.map(t => {
    const d = new Date(t);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  });

  const tempChartData = {
    labels,
    datasets: [
      {
        label: 'High',
        data: trendData.temperature_2m_max,
        borderColor: '#ef4444',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        fill: '+1',
        tension: 0.4,
        pointRadius: timeRange === '7day' ? 4 : 0,
        pointHoverRadius: 6,
      },
      {
        label: 'Low',
        data: trendData.temperature_2m_min,
        borderColor: '#60a5fa',
        backgroundColor: 'rgba(96, 165, 250, 0.1)',
        fill: false,
        tension: 0.4,
        pointRadius: timeRange === '7day' ? 4 : 0,
        pointHoverRadius: 6,
      },
    ],
  };

  const precipChartData = {
    labels,
    datasets: [
      {
        label: 'Precipitation (mm)',
        data: trendData.precipitation_sum || [],
        backgroundColor: 'rgba(96, 165, 250, 0.5)',
        borderColor: '#60a5fa',
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: 'rgba(255,255,255,0.8)',
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 16,
          font: { family: 'Inter', size: 12 },
        },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.9)',
        titleFont: { family: 'Inter' },
        bodyFont: { family: 'Inter' },
        padding: 12,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        ticks: {
          color: 'rgba(255,255,255,0.5)',
          font: { family: 'Inter', size: 11 },
          maxTicksLimit: timeRange === '7day' ? 7 : 10,
        },
        grid: { color: 'rgba(255,255,255,0.05)' },
      },
      y: {
        ticks: {
          color: 'rgba(255,255,255,0.5)',
          font: { family: 'Inter', size: 11 },
        },
        grid: { color: 'rgba(255,255,255,0.05)' },
      },
    },
  };

  const ranges = [
    { value: '7day', label: '7 Days' },
    { value: '30day', label: '30 Days' },
    { value: '90day', label: '90 Days' },
  ];

  return (
    <div className="weather-trends">
      <div className="section-header">
        <TrendingUp size={20} />
        <h3>Weather Trends</h3>
      </div>

      <div className="trends-range-selector">
        <Calendar size={14} />
        {ranges.map(r => (
          <button
            key={r.value}
            className={`filter-chip ${timeRange === r.value ? 'filter-chip-active' : ''}`}
            onClick={() => setTimeRange(r.value)}
          >
            {r.label}
          </button>
        ))}
        {loading && <span className="trends-loading-text">Loading...</span>}
      </div>

      <div className="trends-chart-container glass-card">
        <h4>Temperature Trend</h4>
        <div className="trends-chart">
          <Line data={tempChartData} options={chartOptions} />
        </div>
      </div>

      <div className="trends-chart-container glass-card">
        <h4>Precipitation</h4>
        <div className="trends-chart">
          <Bar data={precipChartData} options={chartOptions} />
        </div>
      </div>
    </div>
  );
}
