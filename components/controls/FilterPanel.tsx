'use client';

import React, { useState, useCallback, memo } from 'react';
import { useData } from '@/components/providers/DataProvider';
import { FilterOptions } from '@/lib/types';

export const FilterPanel = memo(function FilterPanel() {
  const { filters, setFilters, clearFilters } = useData();
  const [minValue, setMinValue] = useState<number | ''>(filters.minValue || '');
  const [maxValue, setMaxValue] = useState<number | ''>(filters.maxValue || '');

  const handleApplyFilters = useCallback(() => {
    setFilters({
      ...filters,
      minValue: minValue === '' ? undefined : Number(minValue),
      maxValue: maxValue === '' ? undefined : Number(maxValue),
    });
  }, [filters, minValue, maxValue, setFilters]);

  const handleClear = useCallback(() => {
    setMinValue('');
    setMaxValue('');
    clearFilters();
  }, [clearFilters]);

  return (
    <div className="surface-card rounded-2xl p-5">
      <h3 className="text-sm font-bold text-purple-300 uppercase tracking-wider mb-4">Filters</h3>
      
      <div className="space-y-4">
        <div>
          <label className="mb-2 block text-xs font-semibold text-purple-300/70 uppercase tracking-wide">
            Min Value
          </label>
          <input
            type="number"
            value={minValue}
            onChange={(e) => setMinValue(e.target.value === '' ? '' : Number(e.target.value))}
            className="w-full rounded-xl border-2 border-purple-500/30 bg-purple-500/10 px-4 py-2.5 text-sm text-purple-200 placeholder-purple-300/50 outline-none ring-offset-2 transition-all focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/20"
            placeholder="Minimum value"
          />
        </div>

        <div>
          <label className="mb-2 block text-xs font-semibold text-purple-300/70 uppercase tracking-wide">
            Max Value
          </label>
          <input
            type="number"
            value={maxValue}
            onChange={(e) => setMaxValue(e.target.value === '' ? '' : Number(e.target.value))}
            className="w-full rounded-xl border-2 border-purple-500/30 bg-purple-500/10 px-4 py-2.5 text-sm text-purple-200 placeholder-purple-300/50 outline-none ring-offset-2 transition-all focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/20"
            placeholder="Maximum value"
          />
        </div>
      </div>

      <div className="flex gap-3 mt-6">
        <button
          onClick={handleApplyFilters}
          className="flex-1 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:scale-105 shadow-lg shadow-cyan-500/50"
        >
          Apply
        </button>
        <button
          onClick={handleClear}
          className="flex-1 rounded-xl bg-purple-500/20 px-4 py-2.5 text-sm font-semibold text-purple-300 hover:bg-purple-500/30 border border-purple-500/30 transition-all"
        >
          Clear
        </button>
      </div>
    </div>
  );
});

