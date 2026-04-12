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
  const [radarFrames, setRadarFrames] = useState({ precipitation: [], clouds: [] });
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
        
        const rainFrames = data.radar?.past ? data.radar.past.map(f => ({
          path: f.path,
          time: new Date(f.time * 1000),
        })) : [];
        
        const cloudFrames = data.satellite?.infrared ? data.satellite.infrared.map(f => ({
          path: f.path,
          time: new Date(f.time * 1000),
        })) : [];

        setRadarFrames({ precipitation: rainFrames, clouds: cloudFrames });
        setCurrentFrame(Math.max(0, rainFrames.length - 1));
      } catch (err) {
        console.error('Failed to fetch radar data:', err);
      }
    }
    fetchRadarData();
  }, []);

  // Animation
  useEffect(() => {
    const frames = activeLayer === 'clouds' ? radarFrames.clouds : radarFrames.precipitation;
    if (playing && frames.length > 0) {
      intervalRef.current = setInterval(() => {
        setCurrentFrame(prev => (prev + 1) % frames.length);
      }, 800);
    }
    return () => clearInterval(intervalRef.current);
  }, [playing, radarFrames, activeLayer]);

  const activeFrames = activeLayer === 'clouds' ? radarFrames.clouds : radarFrames.precipitation;
  let radarTileUrl = null;

  if (activeLayer === 'precipitation' && activeFrames[currentFrame]) {
    // RainViewer scheme 2 (Universal Blue/Color) or 4 (Standard)
    radarTileUrl = `https://tilecache.rainviewer.com${activeFrames[currentFrame].path}/256/{z}/{x}/{y}/4/1_1.png`;
  } else if (activeLayer === 'clouds' && activeFrames[currentFrame]) {
    radarTileUrl = `https://tilecache.rainviewer.com${activeFrames[currentFrame].path}/256/{z}/{x}/{y}/0/1_1.png`;
  } else if (activeLayer === 'temp') {
    radarTileUrl = `https://tile.openweathermap.org/map/temp_new/{z}/{x}/{y}.png?appid=91b1160352ffbde1d8cf02476b7dbf17`;
  }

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
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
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
              max={Math.max(0, activeFrames.length - 1)}
              value={currentFrame}
              disabled={activeLayer === 'temp'}
              onChange={(e) => {
                setPlaying(false);
                setCurrentFrame(parseInt(e.target.value));
              }}
              className="radar-slider"
            />
            <span className="radar-time">
              {activeLayer !== 'temp' && activeFrames[currentFrame]
                ? activeFrames[currentFrame].time.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
                : activeLayer === 'temp' ? 'Current' : '--:--'}
            </span>
          </div>

          <div className="radar-layers">
            <Layers size={14} />
            {layers.map(layer => (
              <button
                key={layer.id}
                className={`radar-layer-btn ${activeLayer === layer.id ? 'active' : ''}`}
                onClick={() => {
                  setActiveLayer(layer.id);
                  if (layer.id === 'temp') {
                    setPlaying(false);
                  }
                }}
              >
                <layer.icon size={14} />
                {layer.label}
              </button>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="radar-legend" style={{
            position: 'absolute', bottom: '80px', right: '10px', zIndex: 1000, 
            background: 'var(--surface-color)', padding: '10px', borderRadius: '8px', 
            boxShadow: '0 2px 10px rgba(0,0,0,0.1)', width: '200px'
        }}>
            <div style={{fontSize: '12px', marginBottom: '8px', fontWeight: 'bold'}}>
                {activeLayer === 'precipitation' ? 'Rainfall (Low to High)' : 
                 activeLayer === 'clouds' ? 'Cloud Cover (Clear to Overcast)' : 
                 'Temperature (-30°C to 40°C)'}
            </div>
            <div style={{
                height: '8px', width: '100%', borderRadius: '4px',
                background: activeLayer === 'precipitation' ? 'linear-gradient(to right, #00FFFF, #00FF00, #FFFF00, #FF0000, #FF00FF)' :
                            activeLayer === 'clouds' ? 'linear-gradient(to right, rgba(0,0,0,0), rgba(200,200,200,0.5), #ffffff)' :
                            'linear-gradient(to right, #821692, #0022a4, #00d282, #ffb300, #ff1a00)'
            }}></div>
            <div style={{display: 'flex', justifyContent: 'space-between', fontSize: '10px', marginTop: '4px', color: 'var(--text-muted)'}}>
                <span>{activeLayer === 'temp' ? 'Low' : 'Low'}</span>
                <span>{activeLayer === 'temp' ? 'High' : 'High'}</span>
            </div>
        </div>
      </div>
    </div>
  );
}
