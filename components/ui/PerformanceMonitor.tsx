'use client';

import React, { memo } from 'react';
import { PerformanceMetrics } from '@/lib/types';
import { MetricCard } from './MetricCard';

interface PerformanceMonitorProps {
  metrics: PerformanceMetrics;
}

export const PerformanceMonitor = memo(function PerformanceMonitor({
  metrics,
}: PerformanceMonitorProps) {
  const getFPSStatus = (fps: number) => {
    if (fps >= 55) return { status: 'Optimal', color: 'green' as const, change: 2.5 };
    if (fps >= 30) return { status: 'Good', color: 'orange' as const, change: -5.2 };
    return { status: 'Needs Optimization', color: 'pink' as const, change: -15.8 };
  };

  const fpsStatus = getFPSStatus(metrics.fps);
  const memoryStatus = metrics.memoryUsage < 50 ? { color: 'green' as const } : metrics.memoryUsage < 100 ? { color: 'orange' as const } : { color: 'pink' as const };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
      <MetricCard
        title="FPS"
        value={metrics.fps}
        change={fpsStatus.change}
        changeLabel="vs target"
        color={fpsStatus.color}
        suffix="/ 60"
        icon={
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        }
      />
      <MetricCard
        title="Memory"
        value={metrics.memoryUsage.toFixed(1)}
        color={memoryStatus.color}
        suffix="MB"
        icon={
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
          </svg>
        }
      />
      <MetricCard
        title="Render Time"
        value={metrics.renderTime.toFixed(1)}
        color="cyan"
        suffix="ms"
        icon={
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        }
      />
      <MetricCard
        title="Data Points"
        value={metrics.dataPointCount.toLocaleString('en-US')}
        color="purple"
        icon={
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        }
      />
      <MetricCard
        title="Latency"
        value={metrics.updateLatency.toFixed(1)}
        color="pink"
        suffix="ms"
        icon={
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
          </svg>
        }
      />
    </div>
  );
});

