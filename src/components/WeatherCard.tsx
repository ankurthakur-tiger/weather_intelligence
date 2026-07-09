import React from 'react';
import { Wind, Droplets, Thermometer, CloudRain, Compass, MapPin } from 'lucide-react';
import { WeatherData } from '../types';
import { getWeatherInfo } from '../utils/weatherUtils';

interface WeatherCardProps {
  data: WeatherData;
}

export default function WeatherCard({ data }: WeatherCardProps) {
  const { city, current, forecast } = data;
  const weatherInfo = getWeatherInfo(current.weatherCode);
  const WeatherIcon = weatherInfo.icon;
  const todayDaily = forecast && forecast[0];

  // Degrees to Compass Direction helper
  const getWindDirection = (deg: number): string => {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(((deg %= 360) < 0 ? deg + 360 : deg) / 22.5) % 16;
    return directions[index];
  };

  // Human-readable format of localized ISO time
  const formatTime = (isoString: string): string => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    } catch {
      return '';
    }
  };

  return (
    <div 
      id="current-weather-card" 
      className="bg-white rounded-2xl border border-slate-100 p-8 space-y-8 hover:shadow-sm transition-all duration-300"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-4">
        {/* Left main block */}
        <div className="flex flex-wrap items-center gap-6 sm:gap-8">
          <h2 className="text-7xl sm:text-8xl font-light tracking-tighter text-slate-900 flex items-start">
            {Math.round(current.temperature)}
            <span className="text-3xl sm:text-4xl font-normal text-blue-600 mt-2 ml-1">°c</span>
          </h2>
          <div className="space-y-1">
            <p className="text-2xl font-bold tracking-tight text-slate-800">{weatherInfo.label}</p>
            {todayDaily && (
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest font-mono">
                High: {Math.round(todayDaily.tempMax)}° • Low: {Math.round(todayDaily.tempMin)}°
              </p>
            )}
            <p className="text-[10px] text-slate-400 font-mono">
              Captured at: {formatTime(current.time)}
            </p>
          </div>
        </div>

        {/* Right detailed block */}
        <div className="grid grid-cols-2 gap-x-6 sm:gap-x-10 gap-y-2 text-left md:text-right border-t md:border-t-0 md:border-l border-slate-100 pt-6 md:pt-0 md:pl-8">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Humidity</p>
          <p className="text-sm font-semibold text-slate-700">{current.humidity}%</p>
          
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Feels Like</p>
          <p className="text-sm font-semibold text-slate-700">{Math.round(current.apparentTemperature)}°C</p>
          
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Wind Velocity</p>
          <p className="text-sm font-semibold text-slate-700 flex items-center md:justify-end gap-1">
            <span>{current.windSpeed} km/h</span>
            <span className="text-xs font-bold text-blue-600 font-mono">({getWindDirection(current.windDirection)})</span>
          </p>
          
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Precipitation</p>
          <p className="text-sm font-semibold text-slate-700">{current.precipitation} mm</p>
        </div>
      </div>
    </div>
  );
}
