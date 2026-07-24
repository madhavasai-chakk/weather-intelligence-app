import React from 'react';
import { DailyForecastFormatted, TemperatureUnit, WindSpeedUnit } from '../types/weather';
import { formatTemperature, formatWindSpeed } from '../utils/unitConversion';
import { getWMOCodeInfo } from '../utils/wmoCodes';
import { WeatherIcon } from './WeatherIcon';
import { Calendar, Umbrella, Wind, SunDim } from 'lucide-react';

interface DailyForecastProps {
  forecasts: DailyForecastFormatted[];
  tempUnit: TemperatureUnit;
  windUnit: WindSpeedUnit;
}

export const DailyForecast: React.FC<DailyForecastProps> = ({
  forecasts,
  tempUnit,
  windUnit,
}) => {
  // Find global max and min for temperature range bar calculation
  const allMax = Math.max(...forecasts.map((f) => f.tempMax));
  const allMin = Math.min(...forecasts.map((f) => f.tempMin));
  const tempRange = Math.max(1, allMax - allMin);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2">
          <Calendar className="w-5 h-5 text-blue-400" />
          <h3 className="text-lg font-bold text-white tracking-tight">7-Day Forecast</h3>
        </div>
        <span className="text-xs text-slate-400 font-medium">Daily outlook & precipitation probability</span>
      </div>

      {/* Grid of 7 Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
        {forecasts.map((day, idx) => {
          const wmoInfo = getWMOCodeInfo(day.weatherCode);

          // Calculate percentage offsets for high/low temp visual bar
          const minPercent = Math.max(0, Math.min(100, ((day.tempMin - allMin) / tempRange) * 100));
          const maxPercent = Math.max(0, Math.min(100, ((day.tempMax - allMin) / tempRange) * 100));
          const widthPercent = Math.max(10, maxPercent - minPercent);

          return (
            <div
              key={day.date}
              className={`p-4 rounded-xl border transition-all flex flex-col justify-between space-y-3 relative overflow-hidden ${
                idx === 0
                  ? 'bg-blue-950/30 border-blue-500/40 shadow-lg'
                  : 'bg-slate-800/60 border-slate-700/60 hover:bg-slate-800 hover:border-slate-600'
              }`}
            >
              {idx === 0 && (
                <div className="absolute top-0 right-0 bg-blue-600 text-[10px] font-bold text-white px-2 py-0.5 rounded-bl-lg uppercase tracking-wider">
                  Today
                </div>
              )}

              {/* Day Name & Date */}
              <div>
                <div className="text-sm font-bold text-white flex items-center justify-between">
                  <span>{day.dayName}</span>
                </div>
                <div className="text-xs text-slate-400">{day.formattedDate}</div>
              </div>

              {/* Icon & WMO Label */}
              <div className="flex items-center space-x-2.5 py-1">
                <div className={`p-2 rounded-lg border ${wmoInfo.badgeBg} shrink-0`}>
                  <WeatherIcon name={wmoInfo.iconName} className="w-6 h-6" size={24} />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-200 truncate" title={wmoInfo.label}>
                    {wmoInfo.label}
                  </div>
                </div>
              </div>

              {/* Temperatures: High / Low */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-300">{formatTemperature(day.tempMax, tempUnit)}</span>
                  <span className="text-slate-500">{formatTemperature(day.tempMin, tempUnit)}</span>
                </div>

                {/* Relative Bar visual */}
                <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden relative">
                  <div
                    className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-blue-400 via-amber-400 to-rose-500"
                    style={{ left: `${minPercent}%`, width: `${widthPercent}%` }}
                  />
                </div>
              </div>

              {/* Extra Stats: Precip & Wind */}
              <div className="border-t border-slate-800/80 pt-2 flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1 text-blue-400" title="Precipitation Probability">
                  <Umbrella className="w-3 h-3" />
                  <span>{day.precipitationProbabilityMax}%</span>
                </span>

                <span className="flex items-center gap-1 text-slate-400" title="Max Wind Speed">
                  <Wind className="w-3 h-3 text-slate-500" />
                  <span>{formatWindSpeed(day.windSpeedMax, windUnit)}</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
