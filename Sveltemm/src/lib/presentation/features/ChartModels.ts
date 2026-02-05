import type { IPriceLine, ISeriesApi } from 'lightweight-charts';

export const CHART_COLORS = {
    background: '#0a0a0b',
    textColor: '#707075',
    gridColor: 'rgba(255, 255, 255, 0.03)',
    upColor: '#00ff9d',
    downColor: '#ff4d4d',
    borderUpColor: '#00ff9d',
    borderDownColor: '#ff4d4d',
    wickUpColor: '#00ff9d',
    wickDownColor: '#ff4d4d',
    orbHigh: '#fbbf24',
    orbLow: '#ef4444',
    orbMid: '#3b82f6',
    targetUp: 'rgba(0, 255, 157, 0.6)',
    targetDown: 'rgba(255, 77, 77, 0.6)',
} as const;

export type CandleSeriesApi = ISeriesApi<'Candlestick'>;
export type VolumeSeriesApi = ISeriesApi<'Histogram'>;

export interface IExtendedPriceLine extends IPriceLine {
     // Marker interface if we need to extend LW charts types, otherwise alias
}

export function getResolutionSeconds(res: string): number {
    const value = parseInt(res.slice(0, -1));
    const unit = res.slice(-1);
    if (unit === 'm') return value * 60;
    if (unit === 'h') return value * 3600;
    if (unit === 'd') return value * 86400;
    return 60;
}
