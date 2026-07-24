import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  DailyForecastFormatted,
  HourlyForecastFormatted,
  TemperatureUnit,
  WindSpeedUnit,
} from '../types/weather';
import { convertTemperature, convertWindSpeed } from '../utils/unitConversion';
import { TrendingUp, BarChart2, Clock, Droplets, Wind } from 'lucide-react';

interface WeatherChartProps {
  dailyForecasts: DailyForecastFormatted[];
  hourlyForecasts: HourlyForecastFormatted[];
  tempUnit: TemperatureUnit;
  windUnit: WindSpeedUnit;
}

type ChartTab = 'temp-daily' | 'temp-hourly' | 'precipitation' | 'wind';

export const WeatherChart: React.FC<WeatherChartProps> = ({
  dailyForecasts,
  hourlyForecasts,
  tempUnit,
  windUnit,
}) => {
  const [activeTab, setActiveTab] = useState<ChartTab>('temp-daily');

  // Format daily data for chart
  const dailyChartData = dailyForecasts.map((d) => ({
    name: d.dayName,
    fullDate: d.formattedDate,
    maxTemp: convertTemperature(d.tempMax, tempUnit),
    minTemp: convertTemperature(d.tempMin, tempUnit),
    precipProb: d.precipitationProbabilityMax,
    windSpeed: convertWindSpeed(d.windSpeedMax, windUnit),
  }));

  // Format hourly data for chart
  const hourlyChartData = hourlyForecasts.map((h) => ({
    time: h.formattedTime,
    temp: convertTemperature(h.temp, tempUnit),
    feelsLike: convertTemperature(h.apparentTemp, tempUnit),
    precipProb: h.pop,
    windSpeed: convertWindSpeed(h.windSpeed, windUnit),
  }));

  const tempSymbol = tempUnit === 'fahrenheit' ? '°F' : '°C';
  const windSymbol = windUnit === 'mph' ? 'mph' : windUnit === 'ms' ? 'm/s' : 'km/h';

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
      {/* Chart Header & Tab Toggles */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center space-x-2">
          <TrendingUp className="w-5 h-5 text-blue-400" />
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight">Weather Intelligence Analytics</h3>
            <p className="text-xs text-slate-400">Interactive trend visualization & forecast metrics</p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex flex-wrap items-center bg-slate-800/80 p-1 rounded-xl border border-slate-700/80 text-xs">
          <button
            onClick={() => setActiveTab('temp-daily')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center space-x-1 ${
              activeTab === 'temp-daily'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span>7-Day Temp</span>
          </button>

          <button
            onClick={() => setActiveTab('temp-hourly')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center space-x-1 ${
              activeTab === 'temp-hourly'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>24h Hourly</span>
          </button>

          <button
            onClick={() => setActiveTab('precipitation')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center space-x-1 ${
              activeTab === 'precipitation'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Droplets className="w-3.5 h-3.5" />
            <span>Rain Risk</span>
          </button>

          <button
            onClick={() => setActiveTab('wind')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center space-x-1 ${
              activeTab === 'wind'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Wind className="w-3.5 h-3.5" />
            <span>Wind</span>
          </button>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="h-72 sm:h-80 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {activeTab === 'temp-daily' ? (
            <AreaChart data={dailyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorMaxTemp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="colorMinTemp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} unit={tempSymbol} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '0.75rem',
                  color: '#fff',
                  fontSize: '12px',
                }}
                formatter={(val: any, name: any) => [
                  `${val}${tempSymbol}`,
                  name === 'maxTemp' ? 'Max Temp' : 'Min Temp',
                ]}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Area
                type="monotone"
                dataKey="maxTemp"
                name="Max Temp"
                stroke="#f43f5e"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorMaxTemp)"
              />
              <Area
                type="monotone"
                dataKey="minTemp"
                name="Min Temp"
                stroke="#38bdf8"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorMinTemp)"
              />
            </AreaChart>
          ) : activeTab === 'temp-hourly' ? (
            <AreaChart data={hourlyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorHourlyTemp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} tickLine={false} interval={2} />
              <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} unit={tempSymbol} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '0.75rem',
                  color: '#fff',
                  fontSize: '12px',
                }}
                formatter={(val: any, name: any) => [
                  `${val}${tempSymbol}`,
                  name === 'temp' ? 'Temperature' : 'Feels Like',
                ]}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Area
                type="monotone"
                dataKey="temp"
                name="Temperature"
                stroke="#6366f1"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorHourlyTemp)"
              />
              <Area
                type="monotone"
                dataKey="feelsLike"
                name="Feels Like"
                stroke="#a855f7"
                strokeWidth={2}
                strokeDasharray="4 4"
                fill="none"
              />
            </AreaChart>
          ) : activeTab === 'precipitation' ? (
            <AreaChart data={dailyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorPrecip" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0284c7" stopOpacity={0.5} />
                  <stop offset="95%" stopColor="#0284c7" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} domain={[0, 100]} unit="%" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '0.75rem',
                  color: '#fff',
                  fontSize: '12px',
                }}
                formatter={(val: any) => [`${val}%`, 'Precipitation Probability']}
              />
              <Area
                type="monotone"
                dataKey="precipProb"
                name="Precipitation Risk (%)"
                stroke="#0284c7"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorPrecip)"
              />
            </AreaChart>
          ) : (
            <AreaChart data={dailyChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorWind" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} unit={` ${windSymbol}`} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '0.75rem',
                  color: '#fff',
                  fontSize: '12px',
                }}
                formatter={(val: any) => [`${val} ${windSymbol}`, 'Max Wind Speed']}
              />
              <Area
                type="monotone"
                dataKey="windSpeed"
                name={`Wind Speed (${windSymbol})`}
                stroke="#10b981"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorWind)"
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};
