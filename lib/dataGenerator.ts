import { DataPoint, AggregationPeriod } from './types';

/**
 * Generates realistic time-series data for performance testing
 */
export class DataGenerator {
  private baseValue: number;
  private trend: number;
  private noise: number;
  private frequency: number;
  private phase: number;

  constructor(
    baseValue: number = 100,
    trend: number = 0.1,
    noise: number = 10,
    frequency: number = 0.001,
    phase: number = 0
  ) {
    this.baseValue = baseValue;
    this.trend = trend;
    this.noise = noise;
    this.frequency = frequency;
    this.phase = phase;
  }

  /**
   * Generate a single data point at a given timestamp
   */
  generatePoint(timestamp: number, category?: string): DataPoint {
    const time = timestamp / 1000; // Convert to seconds
    const trendValue = this.baseValue + this.trend * time;
    const sineWave = Math.sin(2 * Math.PI * this.frequency * time + this.phase) * 20;
    const randomNoise = (Math.random() - 0.5) * this.noise;
    const value = Math.max(0, trendValue + sineWave + randomNoise);

    return {
      timestamp,
      value: Math.round(value * 100) / 100,
      category,
      metadata: {
        generated: true,
      },
    };
  }

  /**
   * Generate multiple data points for a time range
   */
  generateBatch(
    startTime: number,
    endTime: number,
    intervalMs: number = 100,
    category?: string
  ): DataPoint[] {
    const points: DataPoint[] = [];
    for (let time = startTime; time <= endTime; time += intervalMs) {
      points.push(this.generatePoint(time, category));
    }
    return points;
  }

  /**
   * Generate initial dataset for the dashboard
   */
  generateInitialDataset(count: number = 1000): DataPoint[] {
    const now = Date.now();
    const startTime = now - count * 100; // 100ms intervals
    return this.generateBatch(startTime, now, 100);
  }

  /**
   * Generate new data point for real-time updates
   */
  generateNextPoint(previousPoint?: DataPoint): DataPoint {
    const timestamp = previousPoint
      ? previousPoint.timestamp + 100
      : Date.now();
    return this.generatePoint(timestamp);
  }
}

/**
 * Aggregate data points by time period
 */
export function aggregateData(
  data: DataPoint[],
  period: AggregationPeriod
): DataPoint[] {
  if (data.length === 0) return [];

  const aggregated = new Map<number, { sum: number; count: number }>();

  data.forEach((point) => {
    const bucket = Math.floor(point.timestamp / period.milliseconds) * period.milliseconds;
    const existing = aggregated.get(bucket) || { sum: 0, count: 0 };
    aggregated.set(bucket, {
      sum: existing.sum + point.value,
      count: existing.count + 1,
    });
  });

  return Array.from(aggregated.entries())
    .map(([timestamp, { sum, count }]) => ({
      timestamp,
      value: sum / count,
      metadata: { aggregated: true, originalCount: count },
    }))
    .sort((a, b) => a.timestamp - b.timestamp);
}

/**
 * Filter data based on criteria
 */
export function filterData(
  data: DataPoint[],
  options: {
    categories?: string[];
    minValue?: number;
    maxValue?: number;
    timeRange?: { start: number; end: number };
  }
): DataPoint[] {
  return data.filter((point) => {
    if (options.categories && point.category) {
      if (!options.categories.includes(point.category)) return false;
    }
    if (options.minValue !== undefined && point.value < options.minValue) {
      return false;
    }
    if (options.maxValue !== undefined && point.value > options.maxValue) {
      return false;
    }
    if (options.timeRange) {
      if (
        point.timestamp < options.timeRange.start ||
        point.timestamp > options.timeRange.end
      ) {
        return false;
      }
    }
    return true;
  });
}



