import React from 'react';
import {
  GeocodingResult,
  CurrentWeatherData,
  TemperatureUnit,
  WindSpeedUnit,
} from '../types/weather';
import { formatTemperature, formatWindSpeed } from '../utils/unitConversion';
import { getWMOCodeInfo } from '../utils/wmoCodes';
import { WeatherIcon } from './WeatherIcon';
import {
  MapPin,
  Wind,
  Droplets,
  CloudRain,
  Sun,
  Moon,
  Gauge,
  Eye,
  Thermometer,
  Compass,
  ArrowUpRight,
} from 'lucide-react';

interface CurrentWeatherCardProps {
  location: GeocodingResult;
  current: CurrentWeatherData;
  tempUnit: TemperatureUnit;
  windUnit: WindSpeedUnit;
}

export const CurrentWeatherCard: React.FC<CurrentWeatherCardProps> = ({
  location,
  current,
  tempUnit,
  windUnit,
}) => {
  const wmoInfo = getWMOCodeInfo(current.weather_code);
  const isDaytime = current.is_day !== 0;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl relative">
      {/* Background Subtle Gradient Overlay */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />

      <div className="p-5 sm:p-7 space-y-6 relative z-10">
        {/* Top Header: Location Badge & Coordinates */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <div className="flex items-center space-x-2 text-blue-400 font-semibold text-xs tracking-wider uppercase mb-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>Location Profile</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center gap-2">
              {location.name}
              {location.country && (
                <span className="text-base font-normal text-slate-400">
                  {location.admin1 ? `${location.admin1}, ` : ''}
                  {location.country}
                </span>
              )}
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1 font-mono">
              <span>Lat: {location.latitude.toFixed(4)}°</span>
              <span>•</span>
              <span>Lng: {location.longitude.toFixed(4)}°</span>
              {location.elevation !== undefined && (
                <>
                  <span>•</span>
                  <span>Elev: {Math.round(location.elevation)}m</span>
                </>
              )}
              {location.timezone && (
                <>
                  <span>•</span>
                  <span>TZ: {location.timezone}</span>
                </>
              )}
            </div>
          </div>

          {/* Day / Night Badge */}
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium border ${
                isDaytime
                  ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                  : 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30'
              }`}
            >
              {isDaytime ? (
                <>
                  <Sun className="w-3.5 h-3.5 mr-1.5 text-amber-400" /> Daytime
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 mr-1.5 text-indigo-400" /> Nighttime
                </>
              )}
            </span>
          </div>
        </div>

        {/* Core Temperature & Weather Status */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Main Temperature Display */}
          <div className="md:col-span-6 flex items-center space-x-5">
            <div className={`p-4 rounded-2xl border ${wmoInfo.badgeBg} shadow-inner`}>
              <WeatherIcon name={wmoInfo.iconName} className="w-12 h-12" size={48} />
            </div>

            <div>
              <div className="text-5xl sm:text-6xl font-black text-white tracking-tighter">
                {formatTemperature(current.temperature_2m, tempUnit)}
              </div>

              {current.apparent_temperature !== undefined && (
                <p className="text-sm text-slate-400 font-medium mt-1 flex items-center gap-1">
                  <Thermometer className="w-4 h-4 text-slate-500" />
                  Feels like{' '}
                  <span className="text-slate-200 font-semibold">
                    {formatTemperature(current.apparent_temperature, tempUnit)}
                  </span>
                </p>
              )}
            </div>
          </div>

          {/* Condition Overview Banner */}
          <div className="md:col-span-6 bg-slate-800/60 border border-slate-700/80 rounded-xl p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider font-semibold text-slate-400">
                Condition
              </span>
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-md border ${wmoInfo.badgeBg}`}
              >
                {wmoInfo.label}
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed pt-1">{wmoInfo.description}</p>
          </div>
        </div>

        {/* Detailed Weather Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
          {/* Wind Speed */}
          <div className="bg-slate-800/80 border border-slate-700/70 p-3.5 rounded-xl space-y-1">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span className="font-medium">Wind Speed</span>
              <Wind className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-lg font-bold text-white">
              {formatWindSpeed(current.wind_speed_10m, windUnit)}
            </div>
            {current.wind_direction_10m !== undefined && (
              <div className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
                <Compass className="w-3 h-3 text-slate-500" /> {current.wind_direction_10m}° Dir
              </div>
            )}
          </div>

          {/* Humidity */}
          <div className="bg-slate-800/80 border border-slate-700/70 p-3.5 rounded-xl space-y-1">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span className="font-medium">Humidity</span>
              <Droplets className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-lg font-bold text-white">
              {current.relative_humidity_2m !== undefined
                ? `${current.relative_humidity_2m}%`
                : 'N/A'}
            </div>
            <div className="text-[11px] text-slate-400">
              {current.relative_humidity_2m !== undefined && current.relative_humidity_2m > 70
                ? 'High Moisture'
                : 'Comfortable'}
            </div>
          </div>

          {/* Precipitation */}
          <div className="bg-slate-800/80 border border-slate-700/70 p-3.5 rounded-xl space-y-1">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span className="font-medium">Precipitation</span>
              <CloudRain className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-lg font-bold text-white">
              {current.precipitation !== undefined ? `${current.precipitation} mm` : '0 mm'}
            </div>
            <div className="text-[11px] text-slate-400">Current accumulation</div>
          </div>

          {/* Pressure */}
          <div className="bg-slate-800/80 border border-slate-700/70 p-3.5 rounded-xl space-y-1">
            <div className="flex items-center justify-between text-slate-400 text-xs">
              <span className="font-medium">Atm. Pressure</span>
              <Gauge className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-lg font-bold text-white">
              {current.pressure_msl ? `${Math.round(current.pressure_msl)} hPa` : 'N/A'}
            </div>
            <div className="text-[11px] text-slate-400">Mean sea level</div>
          </div>
        </div>
      </div>
    </div>
  );
};
