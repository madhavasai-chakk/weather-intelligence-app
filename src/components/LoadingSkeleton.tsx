import React from 'react';

export const LoadingSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Current Weather Card Skeleton */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="flex justify-between items-center border-b border-slate-800 pb-4">
          <div className="space-y-2">
            <div className="h-4 w-28 bg-slate-800 rounded" />
            <div className="h-8 w-48 bg-slate-800 rounded" />
            <div className="h-3 w-64 bg-slate-800/80 rounded" />
          </div>
          <div className="h-8 w-24 bg-slate-800 rounded-full" />
        </div>

        <div className="flex items-center space-x-6">
          <div className="w-16 h-16 bg-slate-800 rounded-2xl" />
          <div className="space-y-2">
            <div className="h-12 w-36 bg-slate-800 rounded" />
            <div className="h-4 w-24 bg-slate-800/80 rounded" />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 bg-slate-800/80 rounded-xl" />
          ))}
        </div>
      </div>

      {/* 7-Day Forecast Skeleton */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="h-6 w-40 bg-slate-800 rounded" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div key={i} className="h-44 bg-slate-800/60 rounded-xl" />
          ))}
        </div>
      </div>

      {/* Analytics Chart Skeleton */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 h-80 flex flex-col justify-between">
        <div className="h-6 w-52 bg-slate-800 rounded" />
        <div className="h-56 bg-slate-800/40 rounded-xl" />
      </div>
    </div>
  );
};
