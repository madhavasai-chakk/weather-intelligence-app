import React, { useState, useEffect, useCallback } from 'react';
import {
  GeocodingResult,
  OpenMeteoForecastResponse,
  DailyForecastFormatted,
  HourlyForecastFormatted,
  TemperatureUnit,
  WindSpeedUnit,
  SearchHistoryItem,
  Recommendation,
} from './types/weather';
import {
  searchCities,
  fetchWeatherForecast,
  formatDailyForecasts,
  formatHourlyForecasts,
} from './services/openMeteoApi';
import { generatePlanningRecommendations } from './utils/recommendations';

import { Header } from './components/Header';
import { CitySearch } from './components/CitySearch';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { DailyForecast } from './components/DailyForecast';
import { WeatherChart } from './components/WeatherChart';
import { PlanningRecommendations } from './components/PlanningRecommendations';
import { ErrorAlert } from './components/ErrorAlert';
import { LoadingSkeleton } from './components/LoadingSkeleton';

import { Info, ExternalLink, ShieldCheck } from 'lucide-react';

const LOCAL_STORAGE_KEY_HISTORY = 'weather_intelligence_search_history';

export default function App() {
  const [selectedLocation, setSelectedLocation] = useState<GeocodingResult | null>(null);
  const [multipleResults, setMultipleResults] = useState<GeocodingResult[]>([]);
  const [weatherData, setWeatherData] = useState<OpenMeteoForecastResponse | null>(null);
  const [dailyForecasts, setDailyForecasts] = useState<DailyForecastFormatted[]>([]);
  const [hourlyForecasts, setHourlyForecasts] = useState<HourlyForecastFormatted[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [tempUnit, setTempUnit] = useState<TemperatureUnit>('celsius');
  const [windUnit, setWindUnit] = useState<WindSpeedUnit>('kmh');
  const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>([]);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_HISTORY);
      if (saved) {
        setSearchHistory(JSON.parse(saved));
      }
    } catch (e) {
      // Ignore storage errors
    }
  }, []);

  const saveToSearchHistory = (location: GeocodingResult) => {
    setSearchHistory((prev) => {
      const filtered = prev.filter((item) => item.id !== location.id);
      const newItem: SearchHistoryItem = {
        id: location.id,
        name: location.name,
        country: location.country,
        admin1: location.admin1,
        latitude: location.latitude,
        longitude: location.longitude,
        timestamp: Date.now(),
      };
      const updated = [newItem, ...filtered].slice(0, 8);
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY_HISTORY, JSON.stringify(updated));
      } catch (e) {
        // Ignore storage errors
      }
      return updated;
    });
  };

  // Fetch Weather given coordinates and location object
  const loadWeatherForLocation = useCallback(async (location: GeocodingResult) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      setSelectedLocation(location);
      const forecast = await fetchWeatherForecast(location.latitude, location.longitude);
      setWeatherData(forecast);

      if (forecast.daily) {
        setDailyForecasts(formatDailyForecasts(forecast.daily));
      }
      if (forecast.hourly) {
        setHourlyForecasts(formatHourlyForecasts(forecast.hourly));
      }

      saveToSearchHistory(location);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to retrieve weather data.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Main search handler
  const handleCitySearch = async (cityQuery: string) => {
    if (!cityQuery.trim()) {
      setErrorMessage('Please enter a city name to search.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const results = await searchCities(cityQuery);
      setMultipleResults(results);

      // Automatically load weather for primary match
      if (results.length > 0) {
        await loadWeatherForLocation(results[0]);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Error occurred while searching for city.');
      setWeatherData(null);
      setIsLoading(false);
    }
  };

  // Geolocation handler
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setErrorMessage('Geolocation is not supported by your browser.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        const customLocation: GeocodingResult = {
          id: Date.now(),
          name: 'My Current Location',
          latitude: lat,
          longitude: lng,
          country: 'Local Coordinates',
        };

        setMultipleResults([customLocation]);
        await loadWeatherForLocation(customLocation);
      },
      (error) => {
        setIsLoading(false);
        if (error.code === error.PERMISSION_DENIED) {
          setErrorMessage('Location permission was denied. Please search for your city manually.');
        } else {
          setErrorMessage('Unable to retrieve your location coordinates.');
        }
      },
      { timeout: 10000 }
    );
  };

  // Initial load default city (Hyderabad)
  useEffect(() => {
    handleCitySearch('Hyderabad');
  }, []);

  // Compute planning recommendations
  let planningData = null;
  if (weatherData && dailyForecasts.length > 0) {
    planningData = generatePlanningRecommendations(
      weatherData,
      dailyForecasts,
      tempUnit
    );
  }

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased selection:bg-blue-600 selection:text-white">
      {/* App Header */}
      <Header
        tempUnit={tempUnit}
        onTempUnitChange={setTempUnit}
        windUnit={windUnit}
        onWindUnitChange={setWindUnit}
        onPrintReport={handlePrintReport}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* City Search Box */}
        <CitySearch
          onSearch={handleCitySearch}
          onSelectCityResult={loadWeatherForLocation}
          onUseCurrentLocation={handleUseCurrentLocation}
          isLoading={isLoading}
          multipleResults={multipleResults}
          selectedLocation={selectedLocation}
          searchHistory={searchHistory}
          onSelectHistoryItem={(item) =>
            loadWeatherForLocation({
              id: item.id,
              name: item.name,
              country: item.country,
              admin1: item.admin1,
              latitude: item.latitude,
              longitude: item.longitude,
            })
          }
        />

        {/* Error Alert Display */}
        {errorMessage && (
          <ErrorAlert
            message={errorMessage}
            onRetry={() => {
              if (selectedLocation) loadWeatherForLocation(selectedLocation);
              else handleCitySearch('Hyderabad');
            }}
          />
        )}

        {/* Loading Skeleton */}
        {isLoading && <LoadingSkeleton />}

        {/* Weather Dashboard Output */}
        {!isLoading && selectedLocation && weatherData && weatherData.current && (
          <div className="space-y-6 animate-fade-in">
            {/* 1. Current Weather Card */}
            <CurrentWeatherCard
              location={selectedLocation}
              current={weatherData.current}
              tempUnit={tempUnit}
              windUnit={windUnit}
            />

            {/* 2. Planning Recommendations Section */}
            {planningData && (
              <PlanningRecommendations
                recommendations={planningData.recommendations}
                eventSuitabilityScore={planningData.eventSuitabilityScore}
                overallSummary={planningData.overallSummary}
                cityName={selectedLocation.name}
              />
            )}

            {/* 3. 7-Day Forecast Grid */}
            {dailyForecasts.length > 0 && (
              <DailyForecast
                forecasts={dailyForecasts}
                tempUnit={tempUnit}
                windUnit={windUnit}
              />
            )}

            {/* 4. Interactive Weather Chart */}
            {dailyForecasts.length > 0 && (
              <WeatherChart
                dailyForecasts={dailyForecasts}
                hourlyForecasts={hourlyForecasts}
                tempUnit={tempUnit}
                windUnit={windUnit}
              />
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 text-xs text-slate-400 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-blue-400" />
            <span>
              Weather Intelligence App • Powered by public{' '}
              <a
                href="https://open-meteo.com/"
                target="_blank"
                rel="noreferrer"
                className="text-blue-400 hover:underline font-semibold"
              >
                Open-Meteo APIs
              </a>
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <span>No API Keys Required</span>
            <span>•</span>
            <span>Client-Side Architecture</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
