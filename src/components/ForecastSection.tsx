import React from 'react';
import { DailyWeather } from '../types';
import { getWeatherInfo } from '../utils/weatherUtils';

interface ForecastSectionProps {
  forecast: DailyWeather[];
}

export default function ForecastSection({ forecast }: ForecastSectionProps) {
  const getDayName = (dateString: string, index: number): string => {
    if (index === 0) return 'Today';
    
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    } catch {
      return '';
    }
  };

  return (
    <section id="weekly-forecast-section" className="bg-white rounded-xl">
      <p className="text-xs font-bold uppercase text-slate-400 mb-4 tracking-[0.2em] font-mono">
        7-Day Forecast
      </p>
      
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-y-6 gap-x-2 justify-between items-center bg-slate-50/50 rounded-2xl p-6 border border-slate-100">
        {forecast.map((day, idx) => {
          const weather = getWeatherInfo(day.weatherCode);
          const WeatherIcon = weather.icon;

          return (
            <div key={day.date} id={`forecast-day-${idx}`} className="text-center">
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-2 font-mono">
                {getDayName(day.date, idx)}
              </p>
              
              <div className="w-10 h-10 bg-blue-100/50 rounded-full mx-auto mb-2 flex items-center justify-center">
                <WeatherIcon className={`w-5 h-5 ${weather.colorClass} stroke-[1.8]`} />
              </div>
              
              <p className="font-bold text-slate-800 text-sm">
                {Math.round(day.tempMax)}°
                <span className="text-[10px] text-slate-400 font-normal ml-1">
                  / {Math.round(day.tempMin)}°
                </span>
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
