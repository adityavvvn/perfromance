'use client';

import React, { memo } from 'react';

export interface MetricCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  color?: 'purple' | 'cyan' | 'pink' | 'green' | 'orange';
  suffix?: string;
  prefix?: string;
}

export const MetricCard = memo(function MetricCard({
  title,
  value,
  change,
  changeLabel,
  icon,
  trend = 'neutral',
  color = 'purple',
  suffix,
  prefix,
}: MetricCardProps) {
  const colorClasses = {
    purple: {
      bg: 'from-purple-500/20 to-violet-500/20',
      border: 'border-purple-500/30',
      text: 'text-purple-400',
      glow: 'shadow-purple-500/20',
    },
    cyan: {
      bg: 'from-cyan-500/20 to-blue-500/20',
      border: 'border-cyan-500/30',
      text: 'text-cyan-400',
      glow: 'shadow-cyan-500/20',
    },
    pink: {
      bg: 'from-pink-500/20 to-rose-500/20',
      border: 'border-pink-500/30',
      text: 'text-pink-400',
      glow: 'shadow-pink-500/20',
    },
    green: {
      bg: 'from-emerald-500/20 to-teal-500/20',
      border: 'border-emerald-500/30',
      text: 'text-emerald-400',
      glow: 'shadow-emerald-500/20',
    },
    orange: {
      bg: 'from-orange-500/20 to-amber-500/20',
      border: 'border-orange-500/30',
      text: 'text-orange-400',
      glow: 'shadow-orange-500/20',
    },
  };

  const trendColors = {
    up: 'text-emerald-400',
    down: 'text-rose-400',
    neutral: 'text-slate-400',
  };

  const colors = colorClasses[color];

  return (
    <div className={`surface-card rounded-2xl p-6 relative overflow-hidden group hover:scale-[1.02] transition-all duration-300 border ${colors.border} ${colors.glow} shadow-lg`}>
      <div className={`absolute inset-0 bg-gradient-to-br ${colors.bg} opacity-50 group-hover:opacity-70 transition-opacity`} />
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <p className="text-sm font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1">
              {title}
            </p>
            <div className="flex items-baseline gap-2">
              {prefix && <span className="text-2xl font-bold text-slate-600 dark:text-slate-300">{prefix}</span>}
              <span className="text-3xl font-bold text-slate-900 dark:text-white">
                {typeof value === 'number' ? value.toLocaleString('en-US') : value}
              </span>
              {suffix && <span className="text-lg font-semibold text-slate-500 dark:text-slate-400">{suffix}</span>}
            </div>
          </div>
          {icon && (
            <div className={`p-3 rounded-xl bg-gradient-to-br ${colors.bg} border ${colors.border} ${colors.text}`}>
              {icon}
            </div>
          )}
        </div>
        
        {(change !== undefined || changeLabel) && (
          <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-200/50 dark:border-slate-700/50">
            {change !== undefined && (
              <div className={`flex items-center gap-1 ${trendColors[trend]}`}>
                {trend === 'up' && (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                )}
                {trend === 'down' && (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17l5-5m0 0l-5-5m5 5H6" />
                  </svg>
                )}
                <span className="text-sm font-semibold">{Math.abs(change).toFixed(1)}%</span>
              </div>
            )}
            {changeLabel && (
              <span className="text-xs text-slate-500 dark:text-slate-400">{changeLabel}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

