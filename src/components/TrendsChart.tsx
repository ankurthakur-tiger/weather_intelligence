import React, { useState } from 'react';
import { 
  ResponsiveContainer, 
  ComposedChart, 
  Line, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { TrendingUp, Thermometer, CloudRain } from 'lucide-react';
import { DailyWeather } from '../types';

interface TrendsChartProps {
  history: DailyWeather[];
}

export default function TrendsChart({ history }: TrendsChartProps) {
  const [activeMetric, setActiveMetric] = useState<'both' | 'temperature' | 'precipitation'>('both');

  const formatXAxis = (tickItem: string) => {
    try {
      const date = new Date(tickItem);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
      return tickItem;
    }
  };

  const chartData = history.map(item => ({
    date: item.date,
    'Max Temp': Math.round(item.tempMax * 10) / 10,
    'Min Temp': Math.round(item.tempMin * 10) / 10,
    'Precipitation': Math.round(item.precipitationSum * 10) / 10,
  }));

  // Custom tooltips
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-lg font-sans space-y-2 text-xs">
          <p className="font-semibold text-slate-700">
            {new Date(label).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <div className="space-y-1.5 pt-1 border-t border-slate-50">
            {payload.map((entry: any, index: number) => (
              <div key={index} className="flex items-center justify-between gap-6">
                <span className="flex items-center gap-1.5 font-medium text-slate-500">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
                  {entry.name}:
                </span>
                <span className="font-bold text-slate-800">
                  {entry.value} {entry.name.includes('Precipitation') ? 'mm' : '°C'}
                </span>
              </div>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div id="trends-chart-wrapper" className="flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs font-bold uppercase text-slate-400 tracking-[0.2em] font-mono">
          15-Day Historical Trends
        </p>
        
        {/* Metric Toggles */}
        <div className="flex bg-slate-100 p-1 rounded-lg text-[10px] font-bold font-mono">
          <button
            onClick={() => setActiveMetric('both')}
            className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer uppercase tracking-wider ${
              activeMetric === 'both' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setActiveMetric('temperature')}
            className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer uppercase tracking-wider ${
              activeMetric === 'temperature' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Temp
          </button>
          <button
            onClick={() => setActiveMetric('precipitation')}
            className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer uppercase tracking-wider ${
              activeMetric === 'precipitation' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Precip
          </button>
        </div>
      </div>

      <div className="relative bg-white border border-slate-100 rounded-2xl p-6 hover:shadow-sm transition-all duration-300">
        <div className="h-[280px] md:h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorPrecip" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="date" 
                tickFormatter={formatXAxis} 
                stroke="#94a3b8" 
                fontSize={10} 
                tickLine={false}
                dy={10}
              />
              
              {/* Temperature Primary Y-Axis */}
              {(activeMetric === 'both' || activeMetric === 'temperature') && (
                <YAxis 
                  yAxisId="temp"
                  orientation="left"
                  stroke="#94a3b8" 
                  fontSize={10} 
                  tickLine={false}
                  axisLine={false}
                  unit="°"
                />
              )}

              {/* Precipitation Secondary Y-Axis */}
              {(activeMetric === 'both' || activeMetric === 'precipitation') && (
                <YAxis 
                  yAxisId="precip"
                  orientation="right"
                  stroke="#94a3b8" 
                  fontSize={10} 
                  tickLine={false}
                  axisLine={false}
                  unit="mm"
                />
              )}

              <Tooltip content={<CustomTooltip />} />
              <Legend 
                verticalAlign="bottom" 
                height={36} 
                iconSize={8}
                iconType="circle"
                wrapperStyle={{ fontSize: 10, paddingTop: 15 }}
              />

              {/* Precipitation Area Chart */}
              {(activeMetric === 'both' || activeMetric === 'precipitation') && (
                <Area 
                  yAxisId="precip"
                  type="monotone" 
                  dataKey="Precipitation" 
                  stroke="#2563eb" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorPrecip)" 
                  name="Precipitation"
                />
              )}

              {/* Temperature Lines */}
              {(activeMetric === 'both' || activeMetric === 'temperature') && (
                <>
                  <Line 
                    yAxisId="temp"
                    type="monotone" 
                    dataKey="Max Temp" 
                    stroke="#ea580c" 
                    strokeWidth={2}
                    dot={{ r: 2, strokeWidth: 1 }}
                    activeDot={{ r: 4 }}
                    name="Max Temp"
                  />
                  <Line 
                    yAxisId="temp"
                    type="monotone" 
                    dataKey="Min Temp" 
                    stroke="#0284c7" 
                    strokeWidth={2}
                    dot={{ r: 2, strokeWidth: 1 }}
                    activeDot={{ r: 4 }}
                    name="Min Temp"
                  />
                </>
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Legend Footnotes */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4 pt-4 border-t border-slate-100 text-[10px] text-slate-400 font-mono">
          <div className="flex items-center gap-2">
            <Thermometer className="h-3.5 w-3.5 text-orange-500" />
            <span>Orange indicates max afternoon temperature curves.</span>
          </div>
          <div className="flex items-center gap-2">
            <CloudRain className="h-3.5 w-3.5 text-blue-500" />
            <span>Blue shaded area indicates precipitation volume.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
