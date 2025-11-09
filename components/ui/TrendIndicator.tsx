'use client';

import React, { memo } from 'react';

export interface TrendIndicatorProps {
  value: number;
  previousValue?: number;
  label?: string;
  showArrow?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const TrendIndicator = memo(function TrendIndicator({
  value,
  previousValue,
  label,
  showArrow = true,
  size = 'md',
}: TrendIndicatorProps) {
  const change = previousValue !== undefined ? ((value - previousValue) / previousValue) * 100 : 0;
  const isPositive = change > 0;
  const isNeutral = change === 0;

  const sizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  const colorClass = isNeutral
    ? 'text-slate-400'
    : isPositive
    ? 'text-emerald-400'
    : 'text-rose-400';

  const bgColorClass = isNeutral
    ? 'bg-slate-500/20'
    : isPositive
    ? 'bg-emerald-500/20'
    : 'bg-rose-500/20';

  return (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${bgColorClass} ${colorClass}`}>
      {showArrow && !isNeutral && (
        <svg
          className={`w-3 h-3 ${isPositive ? '' : 'rotate-180'}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
        </svg>
      )}
      <span className={`font-semibold ${sizeClasses[size]}`}>
        {isNeutral ? '—' : `${isPositive ? '+' : ''}${change.toFixed(1)}%`}
      </span>
      {label && <span className={`${sizeClasses[size]} opacity-75`}>{label}</span>}
    </div>
  );
});

