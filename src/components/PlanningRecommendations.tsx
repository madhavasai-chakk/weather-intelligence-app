import React, { useState } from 'react';
import { Recommendation } from '../types/weather';
import { WeatherIcon } from './WeatherIcon';
import {
  Lightbulb,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Info,
  Copy,
  Check,
  ShieldCheck,
  Building,
} from 'lucide-react';

interface PlanningRecommendationsProps {
  recommendations: Recommendation[];
  eventSuitabilityScore: number;
  overallSummary: string;
  cityName: string;
}

export const PlanningRecommendations: React.FC<PlanningRecommendationsProps> = ({
  recommendations,
  eventSuitabilityScore,
  overallSummary,
  cityName,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyReport = () => {
    const text = `WEATHER INTELLIGENCE REPORT FOR ${cityName.toUpperCase()}
Suitability Index: ${eventSuitabilityScore}% (${overallSummary})

RECOMMENDED ACTIONS:
${recommendations.map((r, i) => `${i + 1}. [${r.category}] ${r.title}: ${r.text}\n   Action: ${r.action}`).join('\n\n')}
`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const getSeverityBadge = (severity: Recommendation['severity']) => {
    switch (severity) {
      case 'success':
        return {
          bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
          icon: <CheckCircle2 className="w-4 h-4 text-emerald-400" />,
        };
      case 'info':
        return {
          bg: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
          icon: <Info className="w-4 h-4 text-blue-400" />,
        };
      case 'warning':
        return {
          bg: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
          icon: <AlertTriangle className="w-4 h-4 text-amber-400" />,
        };
      case 'alert':
        return {
          bg: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
          icon: <AlertCircle className="w-4 h-4 text-rose-400" />,
        };
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight">Planning Recommendations</h3>
            <p className="text-xs text-slate-400">Contextual business & operational advisories based on weather metrics</p>
          </div>
        </div>

        <button
          onClick={handleCopyReport}
          className="self-start sm:self-auto flex items-center space-x-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-all shadow-sm"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400">Report Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-slate-400" />
              <span>Copy Intelligence Report</span>
            </>
          )}
        </button>
      </div>

      {/* Suitability Index Card */}
      <div className="bg-slate-800/60 border border-slate-700/80 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="relative flex items-center justify-center shrink-0">
            <div className="w-16 h-16 rounded-full border-4 border-slate-700 flex items-center justify-center font-black text-xl text-white">
              {eventSuitabilityScore}%
            </div>
            <div
              className={`absolute inset-0 rounded-full border-4 border-transparent ${
                eventSuitabilityScore >= 75
                  ? 'border-t-emerald-500 border-r-emerald-500'
                  : eventSuitabilityScore >= 50
                  ? 'border-t-amber-500 border-r-amber-500'
                  : 'border-t-rose-500 border-r-rose-500'
              }`}
            />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Event & Outdoor Viability Score
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase ${
                  eventSuitabilityScore >= 75
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : eventSuitabilityScore >= 50
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'bg-rose-500/20 text-rose-300'
                }`}
              >
                {eventSuitabilityScore >= 75
                  ? 'Favorable'
                  : eventSuitabilityScore >= 50
                  ? 'Moderate'
                  : 'Challenging'}
              </span>
            </div>
            <p className="text-sm font-semibold text-white mt-1">{overallSummary}</p>
          </div>
        </div>

        <div className="text-xs text-slate-400 border-t md:border-t-0 md:border-l border-slate-700/80 pt-2 md:pt-0 md:pl-4 max-w-xs font-medium">
          <span className="flex items-center gap-1 text-slate-300 font-semibold mb-0.5">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-400" /> Operational Guidance
          </span>
          Evaluated against temperature limits, wind velocity thresholds, and precipitation probabilities for {cityName}.
        </div>
      </div>

      {/* Grid of Generated Recommendation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {recommendations.map((rec) => {
          const badge = getSeverityBadge(rec.severity);

          return (
            <div
              key={rec.id}
              className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 flex flex-col justify-between space-y-3 hover:border-slate-600 transition-all shadow-sm"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-lg border ${badge.bg}`}
                  >
                    {badge.icon}
                    <span>{rec.category} Advisory</span>
                  </span>

                  <WeatherIcon name={rec.iconName} className="w-5 h-5 text-slate-400" size={20} />
                </div>

                <h4 className="text-base font-bold text-white tracking-tight">{rec.title}</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{rec.text}</p>
              </div>

              <div className="pt-2 border-t border-slate-700/60 text-xs text-slate-400 flex items-start space-x-1.5">
                <span className="font-semibold text-blue-400 shrink-0">Action:</span>
                <span className="text-slate-300 font-medium">{rec.action}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
