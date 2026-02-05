import type { IChartApi, CandlestickData, HistogramData, IPriceLine } from 'lightweight-charts';
import type { ChartMode, OhlcvData, VolumeBarData, ORBLevels, TickerSnapshot } from '$lib/core/domain/models';
import { ThalexMarketRepository } from '$lib/infrastructure/api/ThalexMarketRepository';
import { CHART_COLORS, getResolutionSeconds, type CandleSeriesApi, type VolumeSeriesApi } from './ChartModels';

export class ChartController {
    // State
    isLoading = $state(false);
    lastPrice = $state(0);
    priceChange = $state(0);
    orbLevels: ORBLevels | null = $state(null);
    showORB = $state(true);
    timeRemaining = $state('--:--');
    
    // Config
    mode: ChartMode = $state('time');
    resolution = $state('1m');
    volumeThreshold = $state(0.1);
    tickCount = $state(2500);
    symbol: string;
    venue: string;

    // Internal State
    private repo = new ThalexMarketRepository();
    private chart: IChartApi | null = null;
    private candleSeries: CandleSeriesApi | null = null;
    private volumeSeries: VolumeSeriesApi | null = null;
    
    private nextCandleTime: number | null = null;
    private currentCandle: OhlcvData | null = null;
    private priceLines: IPriceLine[] = [];
    private hasFitted = false;
    
    private abortController: AbortController | null = null;
    private tickerInterval: ReturnType<typeof setInterval> | null = null;
    private timerInterval: ReturnType<typeof setInterval> | null = null;
    private orbInterval: ReturnType<typeof setInterval> | null = null;
    private signalInterval: ReturnType<typeof setInterval> | null = null;

    constructor(symbol: string, venue: string) {
        this.symbol = symbol;
        this.venue = venue;
    }

    init(chart: IChartApi, candleSeries: CandleSeriesApi, volumeSeries: VolumeSeriesApi) {
        this.chart = chart;
        this.candleSeries = candleSeries;
        this.volumeSeries = volumeSeries;
        
        this.startPolling();
        this.loadData();
        this.loadORBLevels();
        this.loadSignals();
    }

    dispose() {
        this.stopPolling();
        if (this.abortController) {
            this.abortController.abort();
        }
    }

    updateConfig(config: { symbol?: string; venue?: string; mode?: ChartMode; resolution?: string; volumeThreshold?: number; tickCount?: number }) {
        let needsReload = false;
        
        if (config.symbol !== undefined && config.symbol !== this.symbol) {
            this.symbol = config.symbol;
            needsReload = true;
        }
        if (config.venue !== undefined && config.venue !== this.venue) {
            this.venue = config.venue;
            needsReload = true;
        }
        if (config.mode !== undefined && config.mode !== this.mode) {
            this.mode = config.mode;
            needsReload = true;
        }
        if (config.resolution !== undefined && config.resolution !== this.resolution) {
            this.resolution = config.resolution;
            needsReload = true;
        }
        if (config.volumeThreshold !== undefined && config.volumeThreshold !== this.volumeThreshold) {
            this.volumeThreshold = config.volumeThreshold;
            needsReload = true;
        }
        if (config.tickCount !== undefined && config.tickCount !== this.tickCount) {
            this.tickCount = config.tickCount;
            needsReload = true;
        }

        if (needsReload) {
            this.hasFitted = false; // Reset fit state on major config change
            this.loadData();
            this.loadORBLevels();
            this.loadSignals();
        }
    }

    private startPolling() {
        this.tickerInterval = setInterval(() => this.pollTicker(), 1000);
        this.timerInterval = setInterval(() => this.updateTimer(), 1000);
        this.orbInterval = setInterval(() => this.loadORBLevels(), 30000);
        this.signalInterval = setInterval(() => this.loadSignals(), 30000);
    }

    private stopPolling() {
        if (this.tickerInterval) clearInterval(this.tickerInterval);
        if (this.timerInterval) clearInterval(this.timerInterval);
        if (this.orbInterval) clearInterval(this.orbInterval);
        if (this.signalInterval) clearInterval(this.signalInterval);
    }

    async loadData() {
        if (this.abortController) {
            this.abortController.abort();
        }
        this.abortController = new AbortController();
        this.isLoading = true;

        try {
            // Trigger sync (non-blocking for better UX, or handled by backend)
            // Ideally sync should be fast or handled in background. 
            // We'll proceed with load even if sync is running, but let's await it briefly or fire-and-forget properly.
            // Keeping original logic for now:
            try {
                if (this.venue === 'All') {
                    const venues = ['Thalex', 'Bybit', 'Binance', 'Hyperliquid'];
                    await Promise.allSettled(venues.map(v => this.repo.syncMarketData(this.symbol, v)));
                } else {
                    await this.repo.syncMarketData(this.symbol, this.venue);
                }
            } catch (err) {
                console.warn('[Chart] Sync failed, proceeding:', err);
            }

            if (this.abortController.signal.aborted) return;

            // Fetch Ticker
            const tickers = await this.repo.getTicker(this.symbol, 1);
            if (this.abortController.signal.aborted) return;

            const apiNow = tickers.length > 0 ? tickers[0].timestamp : Math.floor(Date.now() / 1000);
            if (tickers.length > 0) {
                this.lastPrice = tickers[0].last;
            }

            let data: (OhlcvData | VolumeBarData)[] = [];
            
            if (this.mode === 'time') {
                const end = apiNow;
                const start = end - 3600 * 24;
                data = await this.repo.getHistory(this.symbol, start, end, this.resolution, this.venue);
            } else if (this.mode === 'volume') {
                data = await this.repo.getVolumeBars(this.symbol, this.volumeThreshold, 100, this.venue);
            } else if (this.mode === 'tick') {
                data = await this.repo.getTickBars(this.symbol, this.tickCount, 100, this.venue);
            }

            if (this.abortController.signal.aborted) return;
            
            // Clear chart if no data returned (important for mode switching)
            if (data.length === 0 && this.candleSeries && this.volumeSeries) {
                this.candleSeries.setData([]);
                this.volumeSeries.setData([]);
                this.lastPrice = tickers.length > 0 ? tickers[0].last : 0;
                this.priceChange = 0;
                this.currentCandle = null;
                this.nextCandleTime = null;
                this.updateORBPriceLines(); // Will clear lines if no ORB data or toggle off
                return;
            }

            if (data.length > 0 && this.candleSeries && this.volumeSeries) {
                const sortedData = [...data].sort((a, b) => a.time - b.time);

                const candleData: CandlestickData[] = sortedData.map(d => ({
                    time: d.time as any,
                    open: d.open,
                    high: d.high,
                    low: d.low,
                    close: d.close,
                }));

                const volumeData: HistogramData[] = sortedData.map(d => ({
                    time: d.time as any,
                    value: d.volume,
                    color: d.close >= d.open ? 'rgba(0, 255, 157, 0.4)' : 'rgba(255, 77, 77, 0.4)',
                }));

                this.candleSeries.setData(candleData);
                this.volumeSeries.setData(volumeData);

                const lastCandle = sortedData[sortedData.length - 1];
                this.currentCandle = { ...lastCandle };
                const prevCandle = sortedData[sortedData.length - 2];
                this.lastPrice = lastCandle.close;
                this.priceChange = prevCandle ? ((lastCandle.close - prevCandle.close) / prevCandle.close) * 100 : 0;

                if (this.mode === 'time') {
                    const resolutionSecs = getResolutionSeconds(this.resolution);
                    this.nextCandleTime = lastCandle.time + resolutionSecs;
                    this.updateTimer();
                } else {
                    this.nextCandleTime = null;
                }

                if (!this.hasFitted && this.chart) {
                    this.chart.timeScale().fitContent();
                    this.hasFitted = true;
                }
                
                this.updateORBPriceLines();
            }
        } catch (err: any) {
            if (err.name !== 'AbortError') {
                console.error('Failed to load chart data:', err);
            }
        } finally {
            if (!this.abortController?.signal.aborted) {
                this.isLoading = false;
            }
        }
    }

    async pollTicker() {
        try {
            // For Volume and Tick modes, we need to poll bars, not just ticker
            // because simple ticker updates (price only) cannot construct volume/tick bars accurately.
            if (this.mode === 'volume' || this.mode === 'tick') {
                // We use a lighter loadData call or similar logic
                // But loadData invalidates everything. We might want a dedicated append?
                // For simplicity and "real-time" feel without complex delta logic, 
                // we can just re-fetch the latest bars.
                // However, loadData is heavy (sets data). 
                // Let's implement a specific update for these modes.
                await this.updateLatestBars();
                return;
            }

            const tickers = await this.repo.getTicker(this.symbol, 1, this.venue === 'All' ? undefined : this.venue);
            if (tickers.length === 0) return;

            const ticker = tickers[0];
            const price = ticker.last;

            // Update price stats
            this.lastPrice = price;
            
            this.updateRealTimeCandle(ticker);

        } catch (e) {
            console.error('Polling error:', e);
        }
    }

    private async updateLatestBars() {
        if (!this.candleSeries || !this.volumeSeries) return;

        try {
            let data: (OhlcvData | VolumeBarData)[] = [];
            
            // Fetch fewer bars for update efficiency
            if (this.mode === 'volume') {
                data = await this.repo.getVolumeBars(this.symbol, this.volumeThreshold, 50, this.venue);
            } else if (this.mode === 'tick') {
                data = await this.repo.getTickBars(this.symbol, this.tickCount, 50, this.venue);
            }

            if (data.length > 0) {
                const sortedData = [...data].sort((a, b) => a.time - b.time);
                
                // We could use .update() if we knew exactly which ones are new.
                // LightWeight Charts setData is relatively efficient for small arrays.
                // But to be "real-time" and avoid full redraw flicker, we really want to update the last bar
                // and append new ones.
                // Given the API returns snapshots of bars, let's just setData for now to guarantee consistency 
                // until a delta-stream is available. 
                // Alternatively, we can find the last known time and only append new ones.
                
                // OPTIMIZATION: Check last bar time
                const lastExisting = this.currentCandle;
                
                // Full refresh is safest to fix "stuck" bars or reorgs.
                const candleData: CandlestickData[] = sortedData.map(d => ({
                    time: d.time as any,
                    open: d.open,
                    high: d.high,
                    low: d.low,
                    close: d.close,
                }));

                const volumeData: HistogramData[] = sortedData.map(d => ({
                    time: d.time as any,
                    value: d.volume,
                    color: d.close >= d.open ? 'rgba(0, 255, 157, 0.4)' : 'rgba(255, 77, 77, 0.4)',
                }));

                this.candleSeries.setData(candleData);
                this.volumeSeries.setData(volumeData);
                
                const lastCandle = sortedData[sortedData.length - 1];
                this.currentCandle = { ...lastCandle };
                this.lastPrice = lastCandle.close;
                
                // Update specific Mode stats?
            }
        } catch (e) {
            console.error('Failed to update bars', e);
        }
    }

    private updateRealTimeCandle(ticker: TickerSnapshot) {
        if (!this.candleSeries || !this.currentCandle) return;

        const price = ticker.last;
        const resolutionSecs = getResolutionSeconds(this.resolution);
        const timestamp = Math.floor(ticker.timestamp);
        const candleTime = Math.floor(timestamp / resolutionSecs) * resolutionSecs;

        if (this.mode === 'time') {
            if (this.currentCandle.time === candleTime) {
                // Update existing
                this.currentCandle.close = price;
                this.currentCandle.high = Math.max(this.currentCandle.high, price);
                this.currentCandle.low = Math.min(this.currentCandle.low, price);
            } else if (candleTime > this.currentCandle.time) {
                // New candle
                this.currentCandle = {
                    time: candleTime,
                    open: price,
                    high: price,
                    low: price,
                    close: price,
                    volume: 0
                };
                
                // Update timer target
                this.nextCandleTime = candleTime + resolutionSecs;
            }

            this.candleSeries.update({
                time: this.currentCandle.time as any,
                open: this.currentCandle.open,
                high: this.currentCandle.high,
                low: this.currentCandle.low,
                close: this.currentCandle.close,
            });
        }
    }

    private updateTimer() {
        if (!this.nextCandleTime) {
            this.timeRemaining = '--:--';
            return;
        }

        const now = Math.floor(Date.now() / 1000);
        const diff = this.nextCandleTime - now;

        if (diff <= 0) {
            this.timeRemaining = '00:00';
        } else {
            const minutes = Math.floor(diff / 60);
            const seconds = diff % 60;
            this.timeRemaining = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
    }

    async loadORBLevels() {
        try {
            this.orbLevels = await this.repo.getOpenRangeLevels(this.venue);
            this.updateORBPriceLines();
        } catch (err) {
            console.error('Failed to load ORB levels:', err);
        }
    }

    async loadSignals() {
        if (!this.symbol || !this.candleSeries) return;
        try {
            const signals = await this.repo.getSignalsHistory(this.symbol, 'vamp', 100, this.venue);
            const markers = signals.map(s => ({
                time: s.timestamp as any,
                position: (s.side === 'buy' ? 'belowBar' : 'aboveBar') as any,
                color: s.side === 'buy' ? CHART_COLORS.upColor : CHART_COLORS.downColor,
                shape: (s.side === 'buy' ? 'arrowUp' : 'arrowDown') as any,
                text: 'VAMP',
                size: 2
            }));
            
            // Type-safe marker setting
            // @ts-ignore - setMarkers exists on the series api but might be missing in strict type definition depending on version
            if (this.candleSeries.setMarkers) {
                 // @ts-ignore
                this.candleSeries.setMarkers(markers);
            }
        } catch (err) {
            console.error('Failed to load signals:', err);
        }
    }

    private updateORBPriceLines() {
        if (!this.candleSeries) return;

        // Clear existing
        this.priceLines.forEach(line => {
             // @ts-ignore - removePriceLine signature
            try { this.candleSeries?.removePriceLine(line); } catch {}
        });
        this.priceLines = [];

        if (!this.showORB || !this.orbLevels) return;

        // Add new lines
        const addLine = (price: number, color: string, title: string, style = 0, width: 1 | 2 | 3 | 4 = 1) => {
            if (!this.candleSeries) return;
             // @ts-ignore
            const line = this.candleSeries.createPriceLine({
                price, color, lineWidth: width, lineStyle: style, axisLabelVisible: true, title
            });
            this.priceLines.push(line);
        };

        if (this.orbLevels.orh !== null) addLine(this.orbLevels.orh, CHART_COLORS.orbHigh, 'ORH', 0, 2);
        if (this.orbLevels.orl !== null) addLine(this.orbLevels.orl, CHART_COLORS.orbLow, 'ORL', 0, 2);
        if (this.orbLevels.orm !== null) addLine(this.orbLevels.orm, CHART_COLORS.orbMid, 'ORM', 2, 1);

        this.orbLevels.up_targets.forEach(t => addLine(t.price, CHART_COLORS.targetUp, t.label, 1, 1));
        this.orbLevels.down_targets.forEach(t => addLine(t.price, CHART_COLORS.targetDown, t.label, 1, 1));
    }

    toggleORB() {
        this.showORB = !this.showORB;
        this.updateORBPriceLines();
    }
}
