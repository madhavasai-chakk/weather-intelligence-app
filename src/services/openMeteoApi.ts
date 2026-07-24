import {
  GeocodingResult,
  GeocodingResponse,
  OpenMeteoForecastResponse,
  DailyForecastFormatted,
  HourlyForecastFormatted,
} from '../types/weather';

const GEOCODING_BASE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_BASE_URL = 'https://api.open-meteo.com/v1/forecast';

/**
 * Searches for cities matching the user's input query using Open-Meteo Geocoding API.
 */
export async function searchCities(query: string): Promise<GeocodingResult[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    throw new Error('Please enter a city name to search.');
  }

  const url = `${GEOCODING_BASE_URL}?name=${encodeURIComponent(
    trimmed
  )}&count=10&language=en&format=json`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Geocoding server error: HTTP ${response.status}`);
    }

    const data: GeocodingResponse = await response.json();
    if (!data.results || data.results.length === 0) {
      throw new Error(`City "${trimmed}" not found. Please check the spelling and try again.`);
    }

    return data.results;
  } catch (error: any) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Network error. Please check your internet connection and try again.');
    }
    throw error;
  }
}

/**
 * Fetches current weather, 7-day forecast, and 24-hour weather curve from Open-Meteo Forecast API.
 */
export async function fetchWeatherForecast(
  latitude: number,
  longitude: number
): Promise<OpenMeteoForecastResponse> {
  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m',
    hourly:
      'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,pressure_msl,visibility,wind_speed_10m,uv_index',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max',
    timezone: 'auto',
  });

  const url = `${FORECAST_BASE_URL}?${params.toString()}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Weather API error: HTTP ${response.status}`);
    }

    const data: OpenMeteoForecastResponse = await response.json();
    return data;
  } catch (error: any) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Network error while retrieving weather forecast. Please retry.');
    }
    throw error;
  }
}

/**
 * Formats daily forecast raw arrays into structured daily objects.
 */
export function formatDailyForecasts(
  data: OpenMeteoForecastResponse['daily']
): DailyForecastFormatted[] {
  if (!data || !data.time) return [];

  const days: DailyForecastFormatted[] = [];
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  for (let i = 0; i < Math.min(data.time.length, 7); i++) {
    const dateStr = data.time[i];
    const dateObj = new Date(dateStr + 'T00:00:00');
    const dayName = i === 0 ? 'Today' : daysOfWeek[dateObj.getUTCDay()];

    const formattedDate = dateObj.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });

    days.push({
      date: dateStr,
      dayName,
      formattedDate,
      weatherCode: data.weather_code[i] ?? 0,
      tempMax: Math.round(data.temperature_2m_max[i] ?? 0),
      tempMin: Math.round(data.temperature_2m_min[i] ?? 0),
      apparentTempMax: data.apparent_temperature_max ? Math.round(data.apparent_temperature_max[i] ?? 0) : undefined,
      apparentTempMin: data.apparent_temperature_min ? Math.round(data.apparent_temperature_min[i] ?? 0) : undefined,
      precipitationProbabilityMax: data.precipitation_probability_max ? Math.round(data.precipitation_probability_max[i] ?? 0) : 0,
      precipitationSum: data.precipitation_sum ? Math.round((data.precipitation_sum[i] ?? 0) * 10) / 10 : 0,
      windSpeedMax: data.wind_speed_10m_max ? Math.round(data.wind_speed_10m_max[i] ?? 0) : 0,
      uvIndexMax: data.uv_index_max ? Math.round((data.uv_index_max[i] ?? 0) * 10) / 10 : 0,
      sunrise: data.sunrise ? data.sunrise[i] : undefined,
      sunset: data.sunset ? data.sunset[i] : undefined,
    });
  }

  return days;
}

/**
 * Formats hourly forecast raw arrays into the next 24 hours of data.
 */
export function formatHourlyForecasts(
  data: OpenMeteoForecastResponse['hourly']
): HourlyForecastFormatted[] {
  if (!data || !data.time) return [];

  const hours: HourlyForecastFormatted[] = [];
  const nowStr = new Date().toISOString().substring(0, 13); // "YYYY-MM-DDTHH"

  // Find index closest to now or start from 0
  let startIndex = 0;
  for (let i = 0; i < data.time.length; i++) {
    if (data.time[i].startsWith(nowStr)) {
      startIndex = i;
      break;
    }
  }

  for (let i = startIndex; i < Math.min(startIndex + 24, data.time.length); i++) {
    const rawTime = data.time[i]; // "2026-07-24T14:00"
    const dateObj = new Date(rawTime);
    const hourNum = dateObj.getHours();
    const formattedTime = dateObj.toLocaleTimeString('en-US', {
      hour: 'numeric',
      hour12: true,
    });

    hours.push({
      time: rawTime,
      formattedTime,
      temp: Math.round(data.temperature_2m[i] ?? 0),
      apparentTemp: Math.round(data.apparent_temperature[i] ?? 0),
      pop: Math.round(data.precipitation_probability[i] ?? 0),
      weatherCode: data.weather_code[i] ?? 0,
      windSpeed: Math.round(data.wind_speed_10m[i] ?? 0),
      uvIndex: Math.round((data.uv_index[i] ?? 0) * 10) / 10,
      humidity: Math.round(data.relative_humidity_2m[i] ?? 0),
    });
  }

  return hours;
}
