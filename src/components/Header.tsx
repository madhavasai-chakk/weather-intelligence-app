import React from 'react';
import { TemperatureUnit, WindSpeedUnit } from '../types/weather';
import { CloudSun, Sparkles, Printer } from 'lucide-react';

interface HeaderProps {
  tempUnit: TemperatureUnit;
  onTempUnitChange: (unit: TemperatureUnit) => void;
  windUnit: WindSpeedUnit;
  onWindUnitChange: (unit: WindSpeedUnit) => void;
  onPrintReport?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  tempUnit,
  onTempUnitChange,
  windUnit,
  onWindUnitChange,
  onPrintReport,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur border-b border-slate-800 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo & Name */}
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-xl shadow-lg shadow-blue-500/20 text-white">
            <CloudSun className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
              Weather Intelligence App
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
                <Sparkles className="w-3 h-3 mr-1" /> Open-Meteo API
              </span>
            </h1>
            <p className="text-xs text-slate-400 hidden sm:block">
              Business weather insights & forecast decision engine
            </p>
          </div>
        </div>

        {/* Controls & Unit Toggles */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Temperature Unit Switcher */}
          <div className="bg-slate-800/80 p-1 rounded-lg border border-slate-700/80 flex items-center">
            <button
              onClick={() => onTempUnitChange('celsius')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                tempUnit === 'celsius'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
              }`}
              title="Celsius"
            >
              °C
            </button>
            <button
              onClick={() => onTempUnitChange('fahrenheit')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                tempUnit === 'fahrenheit'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
              }`}
              title="Fahrenheit"
            >
              °F
            </button>
          </div>

          {/* Wind Speed Unit Switcher */}
          <div className="bg-slate-800/80 p-1 rounded-lg border border-slate-700/80 hidden md:flex items-center">
            {(['kmh', 'mph', 'ms'] as WindSpeedUnit[]).map((u) => (
              <button
                key={u}
                onClick={() => onWindUnitChange(u)}
                className={`px-2 py-1 text-xs font-medium rounded-md transition-all uppercase ${
                  windUnit === u
                    ? 'bg-slate-700 text-blue-400 font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {u === 'kmh' ? 'km/h' : u === 'mph' ? 'mph' : 'm/s'}
              </button>
            ))}
          </div>

          {/* Export / Print Report */}
          {onPrintReport && (
            <button
              onClick={onPrintReport}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 transition-colors shadow-sm"
              title="Print weather report summary"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Print Report</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
