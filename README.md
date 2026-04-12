# WeatherVue - Advanced Weather Dashboard

WeatherVue is a modern, responsive, and feature-rich weather dashboard application built with React and Vite. It provides real-time weather information, comprehensive forecasts, and an interactive weather radar.

## 🌟 Key Features

- **Current Weather Conditions:** Real-time metrics including feels-like temperature, humidity, wind, pressure, UV index, and visibility.
- **Detailed Forecasts:** 
  - Hourly forecast displayed as a scrollable timeline.
  - 7-day extended forecast with visual high/low temperature bar charts.
- **Interactive Weather Radar:**
  - Premium Light-themed base map interface.
  - Interactive playback and slider to view historical/nowcast data.
  - **Dynamic Layer Differentiations with Color Legends:**
    - `Rainfall Layer`: From Light to Extreme rain using a smooth color gradient.
    - `Cloud Cover Layer`: Interactive satellite infrared map.
    - `Temperature Layer`: Global thermal gradients representing low to high temperatures.
- **Modern User Interface:** Glassmorphism styling, clean modern typography, and dynamic icons using Lucide React.
- **Extensive Data Providers:** Built using Open-Meteo API for core weather data and RainViewer/OpenWeather APIs for rich radar tiles.

## 🛠️ Technology Stack

- **Framework:** React 19 + Vite
- **Maps & Layers:** Leaflet (`react-leaflet`) for displaying responsive map grids.
- **Data Visualization:** Chart.js (`react-chartjs-2`) for visual data charts and trends.
- **Icons:** `lucide-react`
- **Data Sources:** 
  - [Open-Meteo](https://open-meteo.com) for granular forecasts.
  - [RainViewer](https://www.rainviewer.com/api.html) for scalable radar and satellite map tiles.

## 🚀 Getting Started

To get a local copy up and running, follow these simple steps:

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. **Clone the repository or navigate to your project directory:**
   ```bash
   cd "Weather App"
   ```

2. **Install package dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **View the application:**
   Open your browser and navigate to `http://localhost:5173/`

## 📁 Project Structure

- `/src/components/weather` - Contains core weather display components (Hourly, Weekly, Details).
- `/src/components/visual` - Data visualization, charts, and the interactive `RadarMap`.
- `/src/contexts` - React contexts (e.g., `WeatherContext.jsx`) used for global state management.

---

> **Note:** The temperature and specific map layers utilize free or demonstration tiers of modern weather tile APIs to build the visual graphs without requiring complex API key setups out of the box.
