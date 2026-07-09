import React, { useState, useEffect } from 'react';
import { 
  CloudSun, 
  RefreshCw, 
  Compass, 
  MapPin, 
  Activity, 
  TrendingUp, 
  ShieldCheck, 
  ChevronRight,
  Info
} from 'lucide-react';
import { CityResult, WeatherData, WeatherAlert, ActivityScore } from './types';
import SearchBar from './components/SearchBar';
import WeatherCard from './components/WeatherCard';
import ForecastSection from './components/ForecastSection';
import TrendsChart from './components/TrendsChart';
import Alerts from './components/Alerts';
import ActivityPlanner from './components/ActivityPlanner';
import { getSmartAlerts, getActivityPlanner } from './utils/weatherUtils';

const INITIAL_CITY: CityResult = {
  id: 5128581,
  name: 'New York',
  latitude: 40.71427,
  longitude: -74.00597,
  country: 'United States',
  country_code: 'US',
  admin1: 'New York'
};

export default function App() {
  const [selectedCity, setSelectedCity] = useState<CityResult>(INITIAL_CITY);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Fetch weather and climate trends data from Open-Meteo
  useEffect(() => {
    let active = true;

    async function loadWeather() {
      setLoading(true);
      setError(null);
      try {
        const { latitude, longitude } = selectedCity;
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max&timezone=auto&past_days=15`;
        
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error('Could not retrieve meteorological data.');
        }

        const data = await response.json();
        
        if (!active) return;

        // Parse weather structures
        const currentData = data.current;
        const dailyData = data.daily;

        if (!currentData || !dailyData) {
          throw new Error('Incomplete data packets received.');
        }

        // Dynamically find today's index in the daily data array
        const todayDateStr = new Date().toISOString().split('T')[0];
        let todayIdx = dailyData.time.findIndex((d: string) => d === todayDateStr);
        if (todayIdx === -1) {
          // Fallback if local date matching fails (e.g. timezone mismatch)
          todayIdx = Math.min(15, dailyData.time.length - 7);
        }

        // Map past 15 days of historical data
        const history: any[] = [];
        for (let i = 0; i < todayIdx; i++) {
          history.push({
            date: dailyData.time[i],
            weatherCode: dailyData.weather_code[i],
            tempMax: dailyData.temperature_2m_max[i],
            tempMin: dailyData.temperature_2m_min[i],
            precipitationSum: dailyData.precipitation_sum[i] || 0,
            windSpeedMax: dailyData.wind_speed_10m_max[i] || 0,
          });
        }

        // Map upcoming 7 days of forecast data
        const forecast: any[] = [];
        const forecastLimit = Math.min(todayIdx + 7, dailyData.time.length);
        for (let i = todayIdx; i < forecastLimit; i++) {
          forecast.push({
            date: dailyData.time[i],
            weatherCode: dailyData.weather_code[i],
            tempMax: dailyData.temperature_2m_max[i],
            tempMin: dailyData.temperature_2m_min[i],
            precipitationSum: dailyData.precipitation_sum[i] || 0,
            windSpeedMax: dailyData.wind_speed_10m_max[i] || 0,
          });
        }

        setWeatherData({
          city: selectedCity,
          current: {
            time: currentData.time,
            temperature: currentData.temperature_2m,
            humidity: currentData.relative_humidity_2m,
            apparentTemperature: currentData.apparent_temperature,
            precipitation: currentData.precipitation,
            weatherCode: currentData.weather_code,
            windSpeed: currentData.wind_speed_10m,
            windDirection: currentData.wind_direction_10m,
          },
          forecast,
          history: history.slice(-15) // Keep last 15 days exactly
        });
      } catch (err: any) {
        if (active) {
          console.error('Error fetching weather insights:', err);
          setError(err.message || 'Meteorological service is temporarily offline.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadWeather();

    return () => {
      active = false;
    };
  }, [selectedCity, refreshTrigger]);

  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  // Derive alerts and activity suggestions
  const alerts: WeatherAlert[] = weatherData 
    ? getSmartAlerts(weatherData.current, weatherData.forecast[0]) 
    : [];

  const activityScores: ActivityScore[] = weatherData 
    ? getActivityPlanner(weatherData.current, weatherData.forecast[0]) 
    : [];

  return (
    <div id="weather-intelligence-root" className="min-h-screen bg-white font-sans flex flex-col selection:bg-blue-100 selection:text-blue-900">
      
      {/* Dynamic Header */}
      <header className="flex items-center justify-between px-6 sm:px-10 py-6 border-b border-slate-100 bg-white">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-mono text-base font-bold">W</div>
          <h1 className="text-xl font-bold tracking-tight uppercase text-blue-600">Weather Intel</h1>
        </div>
        
        <div className="text-right flex items-center gap-4 sm:gap-6">
          <button
            id="refresh-data-btn"
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider text-slate-400 hover:text-blue-600 hover:bg-slate-50 border border-slate-100 cursor-pointer disabled:opacity-50 transition-all font-mono"
            title="Refresh Meteorological Packets"
          >
            <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin text-blue-600' : ''}`} />
            <span>Sync</span>
          </button>
          
          <div className="hidden sm:block">
            <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wider font-mono">Current Location</p>
            <p className="text-sm font-semibold text-slate-800">{selectedCity.name}, {selectedCity.country_code || selectedCity.country}</p>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="px-6 sm:px-10 py-8 flex-1 flex flex-col gap-8 max-w-7xl w-full mx-auto">
        
        {/* Search Bar section */}
        <div className="w-full max-w-2xl mx-auto mb-4">
          <SearchBar 
            onSelectCity={setSelectedCity} 
            selectedCity={selectedCity} 
          />
        </div>

        <div id="dashboard-container" className="flex-1">
          {error && (
            <div id="error-banner" className="bg-rose-50 border border-rose-100 rounded-2xl p-6 text-center max-w-lg mx-auto space-y-3">
              <h3 className="text-sm font-bold text-rose-800 font-sans">Connection Error</h3>
              <p className="text-xs text-rose-600 leading-relaxed font-sans">{error}</p>
              <button
                onClick={handleRefresh}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-all cursor-pointer"
              >
                Retry Request
              </button>
            </div>
          )}

          {loading && !weatherData && (
            <div className="py-24 text-center space-y-4 max-w-sm mx-auto">
              <RefreshCw className="h-8 w-8 animate-spin text-blue-600 mx-auto" />
              <p className="text-xs text-slate-500 font-mono">
                RETRIEVING GEOGRAPHICAL SENSORS...
              </p>
            </div>
          )}

          {/* Core Dashboard UI */}
          {weatherData && !error && (
            <div className="space-y-8 animate-in fade-in duration-300">
              
              {/* Dynamic Alerts Section */}
              <section id="alerts-section">
                <Alerts alerts={alerts} />
              </section>

              {/* Main content grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-1">
                
                {/* Left column (col-span-8) */}
                <div className="col-span-1 lg:col-span-8 flex flex-col gap-8">
                  <section id="current-weather">
                    <WeatherCard data={weatherData} />
                  </section>
                  
                  <section id="weekly-forecast">
                    <ForecastSection forecast={weatherData.forecast} />
                  </section>

                  <section id="historical-trends">
                    <TrendsChart history={weatherData.history} />
                  </section>
                </div>

                {/* Right column (col-span-4) */}
                <aside className="col-span-1 lg:col-span-4 flex flex-col gap-8">
                  <section id="activity-planner">
                    <ActivityPlanner scores={activityScores} />
                  </section>
                </aside>

              </div>

            </div>
          )}
        </div>

      </main>

      {/* Footer */}
      <footer className="px-6 sm:px-10 py-6 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-2 text-[10px] font-bold uppercase text-slate-400 tracking-[0.2em] font-mono">
        <p>Powered by Open-Meteo API</p>
        <p>&copy; 2026 Weather Intel</p>
      </footer>

    </div>
  );
}
