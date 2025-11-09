'use client';

import React, { memo, useMemo } from 'react';
import { DataPoint } from '@/lib/types';
import { TrendIndicator } from './TrendIndicator';

export interface StatCardProps {
  title: string;
  data: DataPoint[];
  calculation: 'avg' | 'sum' | 'min' | 'max' | 'count';
  icon?: React.ReactNode;
  color?: 'purple' | 'cyan' | 'pink' | 'green' | 'orange';
  formatValue?: (value: number) => string;
  suffix?: string;
  prefix?: string;
}

export const StatCard = memo(function StatCard({
  title,
  data,
  calculation,
  icon,
  color = 'purple',
  formatValue,
  suffix,
  prefix,
}: StatCardProps) {
  const { current, previous, trend } = useMemo(() => {
    if (data.length === 0) return { current: 0, previous: 0, trend: 'neutral' as const };

    const values = data.map((d) => d.value);
    let current = 0;
    let previous = 0;

    switch (calculation) {
      case 'avg':
        current = values.reduce((a, b) => a + b, 0) / values.length;
        if (data.length > 1) {
          const mid = Math.floor(data.length / 2);
          previous = values.slice(0, mid).reduce((a, b) => a + b, 0) / mid;
        }
        break;
      case 'sum':
        current = values.reduce((a, b) => a + b, 0);
        if (data.length > 1) {
          const mid = Math.floor(data.length / 2);
          previous = values.slice(0, mid).reduce((a, b) => a + b, 0);
        }
        break;
      case 'min':
        current = Math.min(...values);
        if (data.length > 1) {
          const mid = Math.floor(data.length / 2);
          previous = Math.min(...values.slice(0, mid));
        }
        break;
      case 'max':
        current = Math.max(...values);
        if (data.length > 1) {
          const mid = Math.floor(data.length / 2);
          previous = Math.max(...values.slice(0, mid));
        }
        break;
      case 'count':
        current = data.length;
        if (data.length > 1) {
          const mid = Math.floor(data.length / 2);
          previous = mid;
        }
        break;
    }

    const change = previous !== 0 ? ((current - previous) / previous) * 100 : 0;
    const trendValue: 'up' | 'down' | 'neutral' = change > 0 ? 'up' : change < 0 ? 'down' : 'neutral';

    return { current, previous, trend: trendValue };
  }, [data, calculation]);

  // Use consistent 'en-US' locale to avoid hydration mismatch between server and client
  const displayValue = formatValue 
    ? formatValue(current) 
    : current.toLocaleString('en-US', { 
        maximumFractionDigits: 2,
        minimumFractionDigits: 0,
      });

  const colorClasses = {
    purple: {
      bg: 'from-purple-500/10 via-violet-500/10 to-purple-500/10',
      border: 'border-purple-500/20',
      text: 'text-purple-400',
      iconBg: 'bg-purple-500/20',
    },
    cyan: {
      bg: 'from-cyan-500/10 via-blue-500/10 to-cyan-500/10',
      border: 'border-cyan-500/20',
      text: 'text-cyan-400',
      iconBg: 'bg-cyan-500/20',
    },
    pink: {
      bg: 'from-pink-500/10 via-rose-500/10 to-pink-500/10',
      border: 'border-pink-500/20',
      text: 'text-pink-400',
      iconBg: 'bg-pink-500/20',
    },
    green: {
      bg: 'from-emerald-500/10 via-teal-500/10 to-emerald-500/10',
      border: 'border-emerald-500/20',
      text: 'text-emerald-400',
      iconBg: 'bg-emerald-500/20',
    },
    orange: {
      bg: 'from-orange-500/10 via-amber-500/10 to-orange-500/10',
      border: 'border-orange-500/20',
      text: 'text-orange-400',
      iconBg: 'bg-orange-500/20',
    },
  };

  const colors = colorClasses[color];

  return (
    <div className={`surface-card rounded-xl p-5 relative overflow-hidden group hover:scale-[1.02] transition-all duration-300 border ${colors.border}`}>
      <div className={`absolute inset-0 bg-gradient-to-br ${colors.bg} opacity-30 group-hover:opacity-50 transition-opacity`} />
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-3">
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            {title}
          </p>
          {icon && (
            <div className={`p-2 rounded-lg ${colors.iconBg} ${colors.text}`}>
              {icon}
            </div>
          )}
        </div>
        <div className="flex items-baseline gap-2 mb-2">
          {prefix && <span className="text-lg font-semibold text-slate-500 dark:text-slate-400">{prefix}</span>}
          <span className="text-2xl font-bold text-slate-900 dark:text-white" suppressHydrationWarning>
            {displayValue}
          </span>
          {suffix && <span className="text-sm font-medium text-slate-500 dark:text-slate-400">{suffix}</span>}
        </div>
        {previous !== 0 && (
          <TrendIndicator
            value={current}
            previousValue={previous}
            size="sm"
          />
        )}
      </div>
    </div>
  );
});

