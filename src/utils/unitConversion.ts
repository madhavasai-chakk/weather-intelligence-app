import { TemperatureUnit, WindSpeedUnit } from '../types/weather';

export function convertTemperature(celsius: number, unit: TemperatureUnit): number {
  if (unit === 'fahrenheit') {
    return Math.round((celsius * 9) / 5 + 32);
  }
  return Math.round(celsius);
}

export function formatTemperature(celsius: number, unit: TemperatureUnit): string {
  const converted = convertTemperature(celsius, unit);
  const symbol = unit === 'fahrenheit' ? '°F' : '°C';
  return `${converted}${symbol}`;
}

export function convertWindSpeed(kmh: number, unit: WindSpeedUnit): number {
  if (unit === 'mph') {
    return Math.round(kmh * 0.621371);
  }
  if (unit === 'ms') {
    return Math.round((kmh / 3.6) * 10) / 10;
  }
  return Math.round(kmh);
}

export function formatWindSpeed(kmh: number, unit: WindSpeedUnit): string {
  const converted = convertWindSpeed(kmh, unit);
  const unitLabel = unit === 'mph' ? 'mph' : unit === 'ms' ? 'm/s' : 'km/h';
  return `${converted} ${unitLabel}`;
}
