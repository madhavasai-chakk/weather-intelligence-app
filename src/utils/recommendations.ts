import {
  OpenMeteoForecastResponse,
  Recommendation,
  DailyForecastFormatted,
  TemperatureUnit,
} from '../types/weather';
import { formatTemperature } from './unitConversion';

export function generatePlanningRecommendations(
  weatherData: OpenMeteoForecastResponse,
  dailyForecasts: DailyForecastFormatted[],
  unit: TemperatureUnit
): {
  recommendations: Recommendation[];
  eventSuitabilityScore: number;
  overallSummary: string;
} {
  const current = weatherData.current;
  const currentTempC = current?.temperature_2m ?? 20;
  const currentCode = current?.weather_code ?? 0;
  const currentWindKmh = current?.wind_speed_10m ?? 10;
  const currentHumidity = current?.relative_humidity_2m ?? 50;

  // Next 3 days summary
  const nearTermForecasts = dailyForecasts.slice(0, 3);
  const maxPop = Math.max(...nearTermForecasts.map((d) => d.precipitationProbabilityMax || 0));
  const maxTempC = Math.max(...dailyForecasts.map((d) => d.tempMax));
  const minTempC = Math.min(...dailyForecasts.map((d) => d.tempMin));
  const maxWindKmh = Math.max(...dailyForecasts.map((d) => d.windSpeedMax || 0));
  const maxUv = Math.max(...dailyForecasts.map((d) => d.uvIndexMax || 0));

  const recommendations: Recommendation[] = [];

  // 1. Precipitation Recommendation
  if (maxPop >= 60 || [61, 63, 65, 80, 81, 82, 95, 96, 99].includes(currentCode)) {
    recommendations.push({
      id: 'rain-alert',
      category: 'Precipitation',
      severity: maxPop >= 80 ? 'alert' : 'warning',
      title: 'Rain & Umbrella Advisory',
      text: `High precipitation probability (${maxPop}%) detected. Carry an umbrella and consider moving outdoor corporate meetings or site visits indoors.`,
      action: 'Pack rain gear & verify indoor backup venues for upcoming scheduled outdoor activities.',
      iconName: 'Umbrella',
    });
  } else if (maxPop >= 30) {
    recommendations.push({
      id: 'rain-scattered',
      category: 'Precipitation',
      severity: 'info',
      title: 'Possible Passing Showers',
      text: `Slight risk of scattered rain (${maxPop}% probability). Keeping a lightweight umbrella or waterproof coat accessible is recommended.`,
      action: 'Keep quick rain protection handy for field teams.',
      iconName: 'CloudDrizzle',
    });
  } else {
    recommendations.push({
      id: 'dry-clear',
      category: 'Precipitation',
      severity: 'success',
      title: 'Optimal Dry Weather',
      text: 'Precipitation levels remain negligible (<20%). Excellent dry weather conditions for transport and outdoor site operations.',
      action: 'No rain precautions required.',
      iconName: 'Sun',
    });
  }

  // 2. Outdoor Activity Viability
  const isRainy = maxPop > 50 || [61, 63, 65, 80, 81, 82, 95].includes(currentCode);
  const isExtremeHeat = maxTempC > 34;
  const isExtremeCold = minTempC < 5;
  const isHighWind = maxWindKmh > 35;

  if (!isRainy && !isExtremeHeat && !isExtremeCold && !isHighWind) {
    recommendations.push({
      id: 'outdoor-good',
      category: 'Event',
      severity: 'success',
      title: 'Good Day for Outdoor Activities',
      text: 'Mild temperature range, clear/moderate skies, and low wind speeds create ideal conditions for outdoor events, team outings, and construction work.',
      action: 'Proceed with planned outdoor functions and outdoor team gatherings.',
      iconName: 'CalendarCheck',
    });
  } else if (isRainy || isExtremeHeat) {
    recommendations.push({
      id: 'outdoor-indoor-pref',
      category: 'Event',
      severity: 'warning',
      title: 'Consider Indoor Activities',
      text: isRainy
        ? 'Persistent rainfall renders outdoor venues unfavorable. Indoor locations are strongly advised.'
        : `High peak temperature of ${formatTemperature(maxTempC, unit)} makes extended mid-day outdoor activities uncomfortable.`,
      action: 'Schedule client meetings and employee workshops in climate-controlled indoor spaces.',
      iconName: 'Building2',
    });
  }

  // 3. Heat & Hydration Advisory
  if (currentTempC >= 32 || maxTempC >= 33) {
    recommendations.push({
      id: 'heat-hydration',
      category: 'Safety',
      severity: currentTempC >= 38 ? 'alert' : 'warning',
      title: 'Stay Hydrated & Heat Protection',
      text: `Elevated temperatures peaking at ${formatTemperature(maxTempC, unit)}. Field staff should take frequent hydration breaks and avoid prolonged direct sun exposure between 11:00 AM and 3:00 PM.`,
      action: 'Ensure cooling stations and water supplies are available for field employees.',
      iconName: 'Flame',
    });
  } else if (currentTempC <= 10 || minTempC <= 5) {
    recommendations.push({
      id: 'cold-apparel',
      category: 'Safety',
      severity: minTempC <= 0 ? 'alert' : 'info',
      title: 'Carry Warm Clothing',
      text: `Low temperatures dipping to ${formatTemperature(minTempC, unit)}. Thermal layering, heavy coats, and warm outerwear are necessary for early morning commutes and evening work.`,
      action: 'Ensure appropriate cold-weather apparel for outdoor shifts.',
      iconName: 'ThermometerSnowflake',
    });
  }

  // 4. Wind & Logistics Advisory
  if (currentWindKmh >= 35 || maxWindKmh >= 40) {
    recommendations.push({
      id: 'wind-hazard',
      category: 'Wind',
      severity: maxWindKmh >= 50 ? 'alert' : 'warning',
      title: 'Caution for Strong Winds',
      text: `Strong wind gusts up to ${Math.round(maxWindKmh)} km/h detected. Secure loose outdoor signage, temporary event tents, and exercise caution during high-profile logistics or crane operations.`,
      action: 'Inspect outdoor banners and restrict high-elevation drone or crane activities.',
      iconName: 'Wind',
    });
  }

  // 5. UV Protection Advisory
  if (maxUv >= 7) {
    recommendations.push({
      id: 'uv-high',
      category: 'UV',
      severity: maxUv >= 9 ? 'alert' : 'warning',
      title: 'High UV Index Exposure',
      text: `Very high UV Index peak (${maxUv.toFixed(1)}). SPF 30+ sunscreen, protective eyewear, and hats are necessary for outdoor workers to prevent sunburn.`,
      action: 'Apply broad-spectrum sunscreen and wear UV-filtering sunglasses.',
      iconName: 'SunDim',
    });
  }

  // 6. Logistics & Freight Operations
  if ([95, 96, 99].includes(currentCode)) {
    recommendations.push({
      id: 'thunderstorm-logistics',
      category: 'Logistics',
      severity: 'alert',
      title: 'Thunderstorm Travel Risk',
      text: 'Thunderstorm activity with potential hail and electrical discharges. Delay non-essential road trips or air cargo transport until storm fronts clear.',
      action: 'Halt outdoor electrical installations and delay high-risk transport routes.',
      iconName: 'Zap',
    });
  } else if (currentHumidity > 85 && currentTempC > 25) {
    recommendations.push({
      id: 'humidity-comfort',
      category: 'Logistics',
      severity: 'info',
      title: 'High Humidity Environment',
      text: `High relative humidity level (${currentHumidity}%). Ensure adequate dehumidification and air circulation in storage warehouses sensitive to moisture.`,
      action: 'Monitor moisture-sensitive inventory and maintain HVAC airflow.',
      iconName: 'Droplets',
    });
  }

  // Calculate Event Suitability Score (0 - 100)
  let score = 95;
  if (maxPop > 70) score -= 35;
  else if (maxPop > 40) score -= 15;

  if (maxTempC > 36 || minTempC < 2) score -= 20;
  else if (maxTempC > 32 || minTempC < 8) score -= 10;

  if (maxWindKmh > 45) score -= 20;
  else if (maxWindKmh > 30) score -= 10;

  if ([95, 96, 99].includes(currentCode)) score -= 40;

  const eventSuitabilityScore = Math.max(15, Math.min(100, score));

  let overallSummary = 'Overall favorable weather conditions with minimal operational disruption.';
  if (eventSuitabilityScore >= 80) {
    overallSummary = 'Excellent conditions for general business operations, outdoor team events, and travel.';
  } else if (eventSuitabilityScore >= 60) {
    overallSummary = 'Moderate weather conditions. Outdoor activities are manageable with minor precautions.';
  } else if (eventSuitabilityScore >= 40) {
    overallSummary = 'Unfavorable weather trend. Rainy or windy conditions suggest shifting events indoors.';
  } else {
    overallSummary = 'Adverse weather alert. Exercise caution and adjust outdoor schedules accordingly.';
  }

  return {
    recommendations,
    eventSuitabilityScore,
    overallSummary,
  };
}
