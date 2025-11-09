'use client';

import React, { useState, useCallback, memo } from 'react';
import { useData } from '@/components/providers/DataProvider';
import { AggregationPeriod } from '@/lib/types';

const AGGREGATION_PERIODS: AggregationPeriod[] = [
  { type: '1min', label: '1 Minute', milliseconds: 60 * 1000 },
  { type: '5min', label: '5 Minutes', milliseconds: 5 * 60 * 1000 },
  { type: '1hour', label: '1 Hour', milliseconds: 60 * 60 * 1000 },
];

export const TimeRangeSelector = memo(function TimeRangeSelector() {
  const { aggregationPeriod, setAggregationPeriod } = useData();
  const [selectedPeriod, setSelectedPeriod] = useState<AggregationPeriod | null>(
    aggregationPeriod
  );

  const handlePeriodChange = useCallback(
    (period: AggregationPeriod) => {
      setSelectedPeriod(period);
      setAggregationPeriod(period);
    },
    [setAggregationPeriod]
  );

  const handleClear = useCallback(() => {
    setSelectedPeriod(null);
    setAggregationPeriod(null);
  }, [setAggregationPeriod]);

  return (
    <div className="surface-card rounded-2xl p-5">
      <h3 className="text-sm font-bold text-purple-300 uppercase tracking-wider mb-4">Time Aggregation</h3>
      
      <div className="space-y-2">
        {AGGREGATION_PERIODS.map((period) => (
          <button
            key={period.type}
            onClick={() => handlePeriodChange(period)}
            className={`w-full rounded-xl px-4 py-3 text-left text-sm font-semibold transition-all ${
              selectedPeriod?.type === period.type
                ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/50 scale-105'
                : 'bg-purple-500/10 text-purple-300 hover:bg-purple-500/20 border border-purple-500/20'
            }`}
          >
            {period.label}
          </button>
        ))}
      </div>

      {selectedPeriod && (
        <button
          onClick={handleClear}
          className="w-full mt-3 rounded-xl bg-purple-500/20 px-4 py-2.5 text-sm font-semibold text-purple-300 hover:bg-purple-500/30 border border-purple-500/30 transition-all"
        >
          Clear Aggregation
        </button>
      )}
    </div>
  );
});

