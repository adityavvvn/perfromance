'use client';

import React, { memo } from 'react';
import { DataPoint } from '@/lib/types';
import { useVirtualization } from '@/hooks/useVirtualization';

interface DataTableProps {
  data: DataPoint[];
  height?: number;
}

export const DataTable = memo(function DataTable({
  data,
  height = 400,
}: DataTableProps) {
  const {
    containerRef,
    visibleRange,
    totalHeight,
    offsetY,
    handleScroll,
  } = useVirtualization({
    itemHeight: 40,
    containerHeight: height,
    itemCount: data.length,
    overscan: 5,
  });

  const visibleItems = data.slice(visibleRange.start, visibleRange.end + 1);

  return (
    <div className="overflow-hidden rounded-2xl">
      <div className="overflow-x-auto">
        <div
          ref={containerRef}
          onScroll={handleScroll}
          style={{
            height: `${height}px`,
            overflowY: 'auto',
            position: 'relative',
          }}
          className="overflow-x-auto"
        >
          <div style={{ height: `${totalHeight}px`, position: 'relative' }}>
            <div
              style={{
                transform: `translateY(${offsetY}px)`,
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
              }}
            >
              <table className="w-full">
                <thead className="sticky top-0 z-10 bg-gradient-to-r from-purple-500/20 to-violet-500/20 backdrop-blur-sm border-b border-purple-500/30">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-purple-300">
                      Timestamp
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-purple-300">
                      Value
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-purple-300">
                      Category
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-purple-500/10">
                  {visibleItems.map((point, index) => {
                    const actualIndex = visibleRange.start + index;
                    return (
                      <tr
                        key={`${point.timestamp}-${actualIndex}`}
                        className="transition-colors hover:bg-purple-500/10 bg-purple-500/5"
                      >
                        <td className="whitespace-nowrap px-6 py-3 text-sm text-purple-200 font-medium">
                          {new Date(point.timestamp).toLocaleString('en-US')}
                        </td>
                        <td className="whitespace-nowrap px-6 py-3 text-sm text-cyan-300 font-semibold">
                          {point.value.toFixed(2)}
                        </td>
                        <td className="whitespace-nowrap px-6 py-3 text-sm text-purple-300/70">
                          {point.category || 'N/A'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

