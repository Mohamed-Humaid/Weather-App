import { useEffect, useState, useRef } from 'react';
import { useWeather } from '../../contexts/WeatherContext';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import { Map as MapIcon, Play, Pause, Layers, Cloud, Droplets, Thermometer } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function RadarMap() {
  const { location } = useWeather();
  const [radarFrames, setRadarFrames] = useState([]);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [activeLayer, setActiveLayer] = useState('precipitation');
  const intervalRef = useRef(null);

  const center = location ? [location.latitude, location.longitude] : [51.5, -0.12];

  // Fetch RainViewer radar data
  useEffect(() => {
    async function fetchRadarData() {
      try {
        const response = await fetch('https://api.rainviewer.com/public/weather-maps.json');
        const data = await response.json();
        if (data.radar?.past) {
          setRadarFrames(data.radar.past.map(f => ({
            path: f.path,
            time: new Date(f.time * 1000),
          })));
          setCurrentFrame(data.radar.past.length - 1);
        }
      } catch (err) {
        console.error('Failed to fetch radar data:', err);
      }
    }
    fetchRadarData();
  }, []);

  // Animation
  useEffect(() => {
    if (playing && radarFrames.length > 0) {
      intervalRef.current = setInterval(() => {
        setCurrentFrame(prev => (prev + 1) % radarFrames.length);
      }, 800);
    }
    return () => clearInterval(intervalRef.current);
  }, [playing, radarFrames.length]);

  const radarTileUrl = radarFrames[currentFrame]
    ? `https://tilecache.rainviewer.com${radarFrames[currentFrame].path}/256/{z}/{x}/{y}/4/1_1.png`
    : null;

  const layers = [
    { id: 'precipitation', label: 'Rain', icon: Droplets },
    { id: 'clouds', label: 'Clouds', icon: Cloud },
    { id: 'temp', label: 'Temp', icon: Thermometer },
  ];

  return (
    <div className="radar-page">
      <div className="section-header">
        <MapIcon size={20} />
        <h3>Weather Radar</h3>
      </div>

      <div className="radar-container glass-card">
        <MapContainer
          center={center}
          zoom={7}
          className="radar-map"
          zoomControl={true}
        >
          <MapUpdater center={center} />
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://carto.com">CARTO</a>'
          />
          {radarTileUrl && (
            <TileLayer
              url={radarTileUrl}
              opacity={0.6}
              key={currentFrame}
            />
          )}
        </MapContainer>

        <div className="radar-controls">
          <div className="radar-playback">
            <button
              className="btn-icon radar-play-btn"
              onClick={() => setPlaying(!playing)}
              aria-label={playing ? 'Pause' : 'Play'}
            >
              {playing ? <Pause size={18} /> : <Play size={18} />}
            </button>
            <input
              type="range"
              min={0}
              max={Math.max(0, radarFrames.length - 1)}
              value={currentFrame}
              onChange={(e) => {
                setPlaying(false);
                setCurrentFrame(parseInt(e.target.value));
              }}
              className="radar-slider"
            />
            <span className="radar-time">
              {radarFrames[currentFrame]
                ? radarFrames[currentFrame].time.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
                : '--:--'}
            </span>
          </div>

          <div className="radar-layers">
            <Layers size={14} />
            {layers.map(layer => (
              <button
                key={layer.id}
                className={`radar-layer-btn ${activeLayer === layer.id ? 'active' : ''}`}
                onClick={() => setActiveLayer(layer.id)}
              >
                <layer.icon size={14} />
                {layer.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
