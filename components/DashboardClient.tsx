'use client';

import React, { useCallback, useMemo, useState, useTransition, useRef } from 'react';

import { useData } from '@/components/providers/DataProvider';
import { useTheme } from '@/components/providers/ThemeProvider';
import { BarChart } from '@/components/charts/BarChart';
import { Heatmap } from '@/components/charts/Heatmap';
import { LineChart } from '@/components/charts/LineChart';
import { EnhancedLineChart } from '@/components/charts/EnhancedLineChart';
import { ScatterPlot } from '@/components/charts/ScatterPlot';
import { FilterPanel } from '@/components/controls/FilterPanel';
import { TimeRangeSelector } from '@/components/controls/TimeRangeSelector';
import { DataTable } from '@/components/ui/DataTable';
import { PerformanceMonitor } from '@/components/ui/PerformanceMonitor';
import { StatCard } from '@/components/ui/StatCard';
import { AlertBadge } from '@/components/ui/AlertBadge';
import { useDataStream } from '@/hooks/useDataStream';
import { usePerformanceMonitor } from '@/hooks/usePerformanceMonitor';
import { usePanZoom } from '@/hooks/usePanZoom';
import { useFullscreen } from '@/hooks/useFullscreen';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { ChartConfig } from '@/lib/types';
import { exportDashboardToPDF } from '@/lib/pdfExport';
import { exportChartToPNG, exportChartToSVG } from '@/lib/chartExport';
import { exportToCSV, exportToExcel, exportToJSON } from '@/lib/dataExport';
import { ExportDropdown } from '@/components/ui/ExportDropdown';

const CHART_CONFIG: ChartConfig = {
  width: 800,
  height: 400,
  padding: {
    top: 20,
    right: 20,
    bottom: 60,
    left: 60,
  },
  xAxis: {
    label: 'Time',
    showGrid: true,
  },
  yAxis: {
    label: 'Value',
    showGrid: true,
  },
};

const CHART_TYPES = ['line', 'bar', 'scatter', 'heatmap'] as const;
type ChartType = (typeof CHART_TYPES)[number];

export default function DashboardClient() {
  const { aggregatedData, data, setData } = useData();
  const { theme, toggleTheme } = useTheme();

  const [chartType, setChartType] = useState<ChartType>('line');
  const [isStreaming, setIsStreaming] = useState(true);
  const [dataLoad, setDataLoad] = useState(1000);
  const [isExporting, setIsExporting] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [alerts, setAlerts] = useState<Array<{ id: string; type: 'success' | 'warning' | 'error' | 'info'; message: string }>>([]);
  const [, startTransition] = useTransition();

  // Refs for PDF export and fullscreen
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const metricsRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const fullscreenRef = useRef<HTMLDivElement>(null);

  // Pan/Zoom integration
  const { zoomState, handleZoomIn, handleZoomOut, handleReset: handleResetZoom, handlePanStart, handlePanMove, handlePanEnd } = usePanZoom(1);

  // Fullscreen
  const { isFullscreen, toggleFullscreen } = useFullscreen(fullscreenRef);

  // New feature states
  const [showMovingAverage, setShowMovingAverage] = useState(false);
  const [showEMA, setShowEMA] = useState(false);
  const [movingAveragePeriod, setMovingAveragePeriod] = useState(20);
  const [emaPeriod, setEmaPeriod] = useState(12);

  const { data: streamData, startStreaming, stopStreaming, resetData } = useDataStream({
    interval: 100,
    initialCount: dataLoad,
    enabled: isStreaming,
  });

  React.useEffect(() => {
    if (streamData.length === 0) return;
    startTransition(() => {
      setData(streamData);
    });
  }, [streamData, setData, startTransition]);

  const displayData = aggregatedData.length > 0 ? aggregatedData : data;
  const { metrics } = usePerformanceMonitor(displayData.length);

  // Calculate statistics
  const stats = useMemo(() => {
    if (displayData.length === 0) return { avg: 0, min: 0, max: 0, sum: 0 };
    const values = displayData.map(d => d.value);
    return {
      avg: values.reduce((a, b) => a + b, 0) / values.length,
      min: Math.min(...values),
      max: Math.max(...values),
      sum: values.reduce((a, b) => a + b, 0),
    };
  }, [displayData]);

  // Anomaly detection
  React.useEffect(() => {
    if (displayData.length < 10) return;
    const recent = displayData.slice(-10);
    const avg = recent.reduce((a, b) => a + b.value, 0) / recent.length;
    const stdDev = Math.sqrt(recent.reduce((a, b) => a + Math.pow(b.value - avg, 2), 0) / recent.length);
    const lastValue = displayData[displayData.length - 1].value;
    
    if (Math.abs(lastValue - avg) > 3 * stdDev) {
      const alertId = `anomaly-${Date.now()}`;
      setAlerts(prev => [...prev.filter(a => a.id !== alertId), {
        id: alertId,
        type: 'warning',
        message: `Anomaly detected: Value ${lastValue.toFixed(2)} is ${lastValue > avg ? 'above' : 'below'} average`,
      }]);
    }
  }, [displayData]);

  // Apply zoom to data
  const zoomedData = useMemo(() => {
    if (zoomState.scale <= 1) return displayData;
    const visibleCount = Math.max(50, Math.floor(displayData.length / zoomState.scale));
    return displayData.slice(-visibleCount);
  }, [displayData, zoomState.scale]);

  const chartBackground = theme === 'dark' ? '#1e1b2e' : '#ffffff';

  const chartConfig = useMemo(() => {
    if (typeof window === 'undefined') return CHART_CONFIG;

    const isMobile = window.innerWidth < 768;
    const isTablet = window.innerWidth < 1024;

    const width = isMobile
      ? Math.min(400, window.innerWidth - 32)
      : isTablet
      ? Math.min(600, window.innerWidth - 48)
      : Math.min(1200, window.innerWidth - (sidebarOpen ? 320 : 64));

    return {
      ...CHART_CONFIG,
      width,
      height: isMobile ? 300 : 500,
    };
  }, [sidebarOpen]);

  const handleToggleStreaming = useCallback(() => {
    if (isStreaming) {
      stopStreaming();
    } else {
      startStreaming();
    }
    setIsStreaming((prev) => !prev);
  }, [isStreaming, startStreaming, stopStreaming]);

  const handleStressTest = useCallback((count: number) => {
    setDataLoad(count);
    resetData(count);
  }, [resetData]);

  const handleExportPDF = useCallback(async () => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      const chartCanvas = chartContainerRef.current?.querySelector('canvas') as HTMLCanvasElement | null;
      const metricsElement = metricsRef.current;
      const tableElement = tableRef.current;

      await exportDashboardToPDF(
        chartCanvas,
        metricsElement,
        tableElement,
        displayData,
        chartType,
        {
          title: 'Performance Dashboard Report',
          includeMetrics: true,
          includeTable: true,
        }
      );
    } catch (error) {
      console.error('PDF export failed:', error);
      alert('Failed to export PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  }, [isExporting, displayData, chartType]);

  const handleExportPNG = useCallback(() => {
    const chartCanvas = chartContainerRef.current?.querySelector('canvas') as HTMLCanvasElement | null;
    if (chartCanvas) {
      exportChartToPNG(chartCanvas, `chart-${chartType}-${new Date().toISOString().split('T')[0]}.png`);
    }
  }, [chartType]);

  const handleExportSVG = useCallback(() => {
    const chartCanvas = chartContainerRef.current?.querySelector('canvas') as HTMLCanvasElement | null;
    if (chartCanvas) {
      exportChartToSVG(chartCanvas, `chart-${chartType}-${new Date().toISOString().split('T')[0]}.svg`);
    }
  }, [chartType]);

  const handleExportCSV = useCallback(() => {
    exportToCSV(displayData, `dashboard-data-${new Date().toISOString().split('T')[0]}.csv`);
  }, [displayData]);

  const handleExportExcel = useCallback(() => {
    exportToExcel(displayData, `dashboard-data-${new Date().toISOString().split('T')[0]}.xls`);
  }, [displayData]);

  const handleExportJSON = useCallback(() => {
    exportToJSON(displayData, `dashboard-data-${new Date().toISOString().split('T')[0]}.json`);
  }, [displayData]);

  const handleBrushSelect = useCallback((startTime: number, endTime: number) => {
    const filtered = displayData.filter(
      (point) => point.timestamp >= startTime && point.timestamp <= endTime
    );
    if (filtered.length > 0) {
      console.log('Brush selection:', { startTime, endTime, count: filtered.length });
    }
  }, [displayData]);

  useKeyboardShortcuts(
    {
      'f': () => toggleFullscreen(),
      'r': () => handleResetZoom(),
      'z': () => handleZoomIn(),
      'x': () => handleZoomOut(),
      'e': () => handleExportPNG(),
      's': () => handleExportPDF(),
      'shift+s': () => handleExportSVG(),
      'm': () => setShowMovingAverage((prev) => !prev),
      'escape': () => {
        if (isFullscreen) {
          toggleFullscreen();
        }
      },
    },
    true
  );

  const renderChart = () => {
    const props = {
      data: zoomedData,
      config: chartConfig,
      showGrid: true,
      showAxes: true,
      backgroundColor: chartBackground,
    };

    switch (chartType) {
      case 'line':
        return (
          <EnhancedLineChart
            {...props}
            color="#a855f7"
            zoomState={zoomState}
            onPanStart={handlePanStart}
            onPanMove={handlePanMove}
            onPanEnd={handlePanEnd}
            showCrosshair={true}
            showTooltip={true}
            showBrushSelection={true}
            onBrushSelect={handleBrushSelect}
            showMovingAverage={showMovingAverage}
            movingAveragePeriod={movingAveragePeriod}
            showEMA={showEMA}
            emaPeriod={emaPeriod}
          />
        );
      case 'bar':
        return <BarChart {...props} color="#06b6d4" />;
      case 'scatter':
        return <ScatterPlot {...props} color="#ec4899" pointSize={3} />;
      case 'heatmap':
        return <Heatmap {...props} />;
      default:
        return (
          <EnhancedLineChart
            {...props}
            color="#a855f7"
            zoomState={zoomState}
            onPanStart={handlePanStart}
            onPanMove={handlePanMove}
            onPanEnd={handlePanEnd}
            showCrosshair={true}
            showTooltip={true}
            showBrushSelection={true}
            onBrushSelect={handleBrushSelect}
            showMovingAverage={showMovingAverage}
            movingAveragePeriod={movingAveragePeriod}
            showEMA={showEMA}
            emaPeriod={emaPeriod}
          />
        );
    }
  };

  return (
    <div ref={fullscreenRef} className={`${isFullscreen ? 'fixed inset-0 z-50' : 'min-h-screen'} relative`}>
      {/* Premium Header */}
      <header className="sticky top-0 z-30 border-b border-purple-500/20 bg-gradient-to-r from-purple-950/90 via-violet-950/90 to-purple-950/90 backdrop-blur-xl shadow-2xl">
        <div className="mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-20 items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/30 transition-colors"
              >
                <svg className="w-5 h-5 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <div>
                <h1 className="text-2xl font-bold premium-gradient-text bg-clip-text text-transparent">
                  Performance Analytics
                </h1>
                <p className="text-xs text-purple-300/70 mt-0.5">
                  Real-time data visualization & insights
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {/* Alerts */}
              {alerts.length > 0 && (
                <div className="flex gap-2">
                  {alerts.slice(-2).map(alert => (
                    <AlertBadge
                      key={alert.id}
                      type={alert.type}
                      message={alert.message}
                      onClose={() => setAlerts(prev => prev.filter(a => a.id !== alert.id))}
                    />
                  ))}
                </div>
              )}
              
              <button
                onClick={toggleTheme}
                className="p-2.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/30 text-purple-300 transition-all hover:scale-105"
                title="Toggle Theme"
              >
                {theme === 'dark' ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                  </svg>
                )}
              </button>

              <button
                onClick={handleToggleStreaming}
                className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition-all hover:scale-105 ${
                  isStreaming
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/50'
                    : 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-lg shadow-rose-500/50'
                }`}
              >
                {isStreaming ? (
                  <span className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                    Live
                  </span>
                ) : (
                  'Paused'
                )}
              </button>

              <ExportDropdown
                onExportPDF={handleExportPDF}
                onExportPNG={handleExportPNG}
                onExportSVG={handleExportSVG}
                onExportCSV={handleExportCSV}
                onExportExcel={handleExportExcel}
                onExportJSON={handleExportJSON}
                isExporting={isExporting}
              />

              <button
                onClick={toggleFullscreen}
                className="p-2.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/30 text-purple-300 transition-all hover:scale-105"
                title="Toggle Fullscreen (F)"
              >
                {isFullscreen ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`${
            sidebarOpen ? 'w-80' : 'w-0'
          } transition-all duration-300 overflow-hidden border-r border-purple-500/20 bg-gradient-to-b from-purple-950/50 to-violet-950/50 backdrop-blur-xl`}
        >
          <div className="h-full overflow-y-auto p-6 space-y-6">
            {/* Chart Type Selection */}
            <div className="surface-card rounded-2xl p-5">
              <h3 className="text-sm font-bold text-purple-300 uppercase tracking-wider mb-4">Chart Type</h3>
              <div className="grid grid-cols-2 gap-2">
                {CHART_TYPES.map((type) => (
                  <button
                    key={type}
                    onClick={() => setChartType(type)}
                    className={`px-4 py-3 rounded-xl text-sm font-semibold capitalize transition-all ${
                      chartType === type
                        ? 'bg-gradient-to-r from-purple-500 to-violet-500 text-white shadow-lg shadow-purple-500/50 scale-105'
                        : 'bg-purple-500/10 text-purple-300 hover:bg-purple-500/20 border border-purple-500/20'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Zoom Controls */}
            <div className="surface-card rounded-2xl p-5">
              <h3 className="text-sm font-bold text-purple-300 uppercase tracking-wider mb-4">Navigation</h3>
              <div className="space-y-2">
                <button
                  onClick={handleZoomIn}
                  className="w-full px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold text-sm transition-all hover:scale-105 shadow-lg shadow-cyan-500/50"
                  title="Zoom In (Z)"
                >
                  Zoom In
                </button>
                <button
                  onClick={handleZoomOut}
                  className="w-full px-4 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold text-sm transition-all hover:scale-105 shadow-lg shadow-pink-500/50"
                  title="Zoom Out (X)"
                >
                  Zoom Out
                </button>
                <button
                  onClick={handleResetZoom}
                  className="w-full px-4 py-2.5 rounded-xl bg-purple-500/20 text-purple-300 font-semibold text-sm hover:bg-purple-500/30 border border-purple-500/30 transition-all"
                  title="Reset (R)"
                >
                  Reset View
                </button>
                <div className="text-xs text-purple-300/70 mt-3 pt-3 border-t border-purple-500/20">
                  Zoom: {zoomState.scale.toFixed(2)}x
                </div>
              </div>
            </div>

            {/* Time Range */}
            <TimeRangeSelector />

            {/* Filters */}
            <FilterPanel />

            {/* Statistical Overlays */}
            {chartType === 'line' && (
              <div className="surface-card rounded-2xl p-5 border-2 border-cyan-500/30">
                <h3 className="text-sm font-bold text-cyan-300 uppercase tracking-wider mb-4">Analytics</h3>
                <div className="space-y-4">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showMovingAverage}
                      onChange={(e) => setShowMovingAverage(e.target.checked)}
                      className="w-5 h-5 rounded border-purple-500/30 bg-purple-500/10 text-cyan-500 focus:ring-cyan-500"
                    />
                    <span className="text-sm font-medium text-purple-200">Moving Average</span>
                  </label>
                  {showMovingAverage && (
                    <div className="ml-8 space-y-2">
                      <label className="block text-xs text-purple-300/70">Period: {movingAveragePeriod}</label>
                      <input
                        type="range"
                        min="5"
                        max="50"
                        value={movingAveragePeriod}
                        onChange={(e) => setMovingAveragePeriod(parseInt(e.target.value))}
                        className="w-full accent-cyan-500"
                      />
                    </div>
                  )}

                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showEMA}
                      onChange={(e) => setShowEMA(e.target.checked)}
                      className="w-5 h-5 rounded border-purple-500/30 bg-purple-500/10 text-cyan-500 focus:ring-cyan-500"
                    />
                    <span className="text-sm font-medium text-purple-200">Exponential MA</span>
                  </label>
                  {showEMA && (
                    <div className="ml-8 space-y-2">
                      <label className="block text-xs text-purple-300/70">Period: {emaPeriod}</label>
                      <input
                        type="range"
                        min="5"
                        max="30"
                        value={emaPeriod}
                        onChange={(e) => setEmaPeriod(parseInt(e.target.value))}
                        className="w-full accent-cyan-500"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          <div className="p-6 space-y-6">
            {/* Performance Metrics */}
            <div ref={metricsRef}>
              <PerformanceMonitor metrics={metrics} />
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Average Value"
                data={displayData}
                calculation="avg"
                color="purple"
                formatValue={(v) => v.toFixed(2)}
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                }
              />
              <StatCard
                title="Maximum"
                data={displayData}
                calculation="max"
                color="cyan"
                formatValue={(v) => v.toFixed(2)}
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                }
              />
              <StatCard
                title="Minimum"
                data={displayData}
                calculation="min"
                color="pink"
                formatValue={(v) => v.toFixed(2)}
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                  </svg>
                }
              />
              <StatCard
                title="Total Sum"
                data={displayData}
                calculation="sum"
                color="green"
                formatValue={(v) => v.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                }
              />
            </div>

            {/* Chart Section */}
            <div className="surface-section rounded-3xl p-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white capitalize">
                    {chartType} Visualization
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    {zoomedData.length.toLocaleString('en-US')} data points • {displayData.length.toLocaleString('en-US')} total
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="px-4 py-2 rounded-xl bg-purple-500/20 border border-purple-500/30">
                    <span className="text-xs text-purple-300/70 uppercase tracking-wider">Streaming</span>
                    <div className="flex items-center gap-2 mt-1">
                      <div className={`w-2 h-2 rounded-full ${isStreaming ? 'bg-emerald-400 animate-pulse' : 'bg-slate-400'}`}></div>
                      <span className="text-sm font-semibold text-purple-200">
                        {isStreaming ? 'Active' : 'Paused'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <div ref={chartContainerRef} className="w-full" style={{ height: '500px' }}>
                {renderChart()}
              </div>
            </div>

            {/* Data Table */}
            <div ref={tableRef} className="surface-section rounded-3xl p-8">
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Data Table</h3>
              <DataTable data={displayData.slice(-1000)} height={400} />
            </div>

            {/* Stress Test Section */}
            <div className="surface-section rounded-3xl p-8 border-2 border-cyan-500/20">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-cyan-400 animate-pulse shadow-lg shadow-cyan-400/50"></div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Performance Stress Test</h2>
                </div>
                <div className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/30">
                  <p className="text-xs font-semibold text-cyan-300 uppercase tracking-wide mb-1">Current Load</p>
                  <p className="text-3xl font-bold text-cyan-400">
                    {dataLoad.toLocaleString('en-US')}
                    <span className="text-base font-normal text-purple-300/70 ml-2">points</span>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                {[1000, 10000, 50000, 100000].map((count) => (
                  <button
                    key={count}
                    onClick={() => handleStressTest(count)}
                    className={`group relative rounded-xl px-6 py-6 text-sm font-bold transition-all duration-300 transform hover:scale-105 ${
                      dataLoad === count
                        ? 'bg-gradient-to-br from-cyan-500 to-blue-500 text-white shadow-xl shadow-cyan-500/50 ring-2 ring-cyan-400/50 scale-105'
                        : 'bg-purple-500/10 text-purple-300 hover:bg-purple-500/20 border-2 border-purple-500/20 hover:border-cyan-500/50'
                    }`}
                  >
                    <div className="flex flex-col items-center gap-2">
                      <div className={`text-3xl ${dataLoad === count ? 'text-white' : 'text-cyan-400'}`}>
                        {count >= 1000 ? `${count / 1000}K` : count}
                      </div>
                      <div className="text-xs uppercase tracking-wider">
                        {count === 1000 ? 'Normal' : count === 10000 ? 'Standard' : count === 50000 ? 'Extreme' : 'Maximum'}
                      </div>
                    </div>
                    {dataLoad === count && (
                      <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-white animate-pulse"></div>
                    )}
                  </button>
                ))}
              </div>

              <div className="pt-6 border-t border-purple-500/20">
                <label className="block text-sm font-bold text-purple-300 uppercase tracking-wide mb-3">
                  Custom Load Configuration
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="100"
                    max="200000"
                    step="1000"
                    value={dataLoad}
                    onChange={(e) => {
                      const value = Math.max(100, Math.min(200000, parseInt(e.target.value) || 1000));
                      setDataLoad(value);
                    }}
                    onBlur={() => resetData(dataLoad)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        resetData(dataLoad);
                      }
                    }}
                    className="w-full rounded-xl border-2 border-purple-500/30 bg-purple-500/10 px-6 py-4 text-lg font-bold text-purple-200 placeholder-purple-300/50 outline-none ring-offset-2 transition-all focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/20 shadow-lg"
                    placeholder="Enter data point count"
                  />
                  <div className="absolute right-6 top-1/2 -translate-y-1/2 text-sm font-bold text-purple-300/70 bg-purple-500/20 px-3 py-1 rounded-lg">
                    points
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs text-purple-300/70">
                  <span>Minimum: 100 points</span>
                  <span className="font-semibold">Maximum: 200,000 points</span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
