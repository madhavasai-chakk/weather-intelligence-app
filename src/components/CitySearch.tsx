import React, { useState, FormEvent } from 'react';
import { Search, MapPin, Navigation, History, Globe, Check, ChevronDown } from 'lucide-react';
import { GeocodingResult, SearchHistoryItem } from '../types/weather';

interface CitySearchProps {
  onSearch: (cityQuery: string) => void;
  onSelectCityResult: (location: GeocodingResult) => void;
  onUseCurrentLocation: () => void;
  isLoading: boolean;
  multipleResults: GeocodingResult[];
  selectedLocation: GeocodingResult | null;
  searchHistory: SearchHistoryItem[];
  onSelectHistoryItem: (item: SearchHistoryItem) => void;
}

const POPULAR_CITIES = [
  'Hyderabad',
  'London',
  'New York',
  'Mumbai',
  'Tokyo',
  'Singapore',
  'Dubai',
  'Sydney',
];

export const CitySearch: React.FC<CitySearchProps> = ({
  onSearch,
  onSelectCityResult,
  onUseCurrentLocation,
  isLoading,
  multipleResults,
  selectedLocation,
  searchHistory,
  onSelectHistoryItem,
}) => {
  const [query, setQuery] = useState('');
  const [showDisambiguation, setShowDisambiguation] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query);
      setShowDisambiguation(true);
    }
  };

  const handleChipClick = (cityName: string) => {
    setQuery(cityName);
    onSearch(cityName);
    setShowDisambiguation(true);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl space-y-4">
      {/* Search Input Box Form */}
      <form onSubmit={handleSubmit} className="relative">
        <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-5 h-5 text-slate-400" />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter city name (e.g., Hyderabad, London, New York)..."
              disabled={isLoading}
              className="w-full pl-11 pr-4 py-3 bg-slate-800/90 hover:bg-slate-800 text-white placeholder-slate-400 rounded-xl border border-slate-700/80 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none transition-all text-sm sm:text-base font-medium"
            />
            {query && !isLoading && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-xs text-slate-400 hover:text-white"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={isLoading || !query.trim()}
              className="flex-1 sm:flex-none px-6 py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-semibold rounded-xl shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center space-x-2 text-sm disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Searching...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>Search</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onUseCurrentLocation}
              disabled={isLoading}
              title="Use current geolocation coordinates"
              className="px-3.5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl border border-slate-700 transition-all flex items-center justify-center space-x-1.5 text-xs font-medium"
            >
              <Navigation className="w-4 h-4 text-blue-400" />
              <span className="hidden lg:inline">My Location</span>
            </button>
          </div>
        </div>
      </form>

      {/* Disambiguation: Multiple City Search Results Choice */}
      {multipleResults.length > 1 && showDisambiguation && (
        <div className="p-3.5 bg-slate-800/80 border border-blue-500/30 rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-blue-300 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" /> Multiple matching locations found ({multipleResults.length}). Select your city:
            </span>
            <button
              onClick={() => setShowDisambiguation(false)}
              className="text-xs text-slate-400 hover:text-white"
            >
              Dismiss
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-1">
            {multipleResults.map((loc) => {
              const isSelected = selectedLocation?.id === loc.id;
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => {
                    onSelectCityResult(loc);
                    setShowDisambiguation(false);
                  }}
                  className={`p-2.5 rounded-lg border text-left transition-all text-xs flex items-center justify-between ${
                    isSelected
                      ? 'bg-blue-600/20 border-blue-500 text-white font-medium'
                      : 'bg-slate-900/60 border-slate-700 text-slate-300 hover:bg-slate-700/60 hover:border-slate-600'
                  }`}
                >
                  <div className="truncate pr-2">
                    <div className="font-semibold text-white truncate">{loc.name}</div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {loc.admin1 ? `${loc.admin1}, ` : ''}{loc.country || 'Unknown'}
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      {loc.latitude.toFixed(2)}°, {loc.longitude.toFixed(2)}°
                    </div>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-blue-400 shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Popular Quick Suggestions */}
      <div className="pt-1 flex flex-wrap items-center gap-1.5 text-xs">
        <span className="text-slate-400 font-medium mr-1 flex items-center gap-1">
          <MapPin className="w-3 h-3 text-blue-400" /> Popular:
        </span>
        {POPULAR_CITIES.map((city) => (
          <button
            key={city}
            type="button"
            onClick={() => handleChipClick(city)}
            disabled={isLoading}
            className="px-2.5 py-1 bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 hover:text-white rounded-lg border border-slate-700/70 transition-all font-medium hover:border-blue-500/40"
          >
            {city}
          </button>
        ))}
      </div>

      {/* Recent Search History */}
      {searchHistory.length > 0 && (
        <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-400 font-medium mr-1 flex items-center gap-1">
            <History className="w-3 h-3 text-slate-400" /> Recent:
          </span>
          {searchHistory.slice(0, 5).map((item) => (
            <button
              key={`${item.id}-${item.timestamp}`}
              type="button"
              onClick={() => onSelectHistoryItem(item)}
              disabled={isLoading}
              className="px-2.5 py-1 bg-slate-900 text-slate-300 hover:text-blue-300 hover:bg-slate-800 rounded-md border border-slate-800 transition-all text-xs"
            >
              {item.name} {item.country ? `(${item.country})` : ''}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
