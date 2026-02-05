import type { OhlcvData, TickerSnapshot } from '$lib/core/domain/models';

export class MarketDataService {
    /**
     * Aggregates a list of ticker snapshots into OHLCV candles valid for the given resolution.
     * Currently supports converting tick data into 1-minute candles.
     */
    aggregateTickersToCandles(tickers: TickerSnapshot[], resolution: string = '1m'): OhlcvData[] {
        if (!tickers || tickers.length === 0) {
            return [];
        }

        // Sort by timestamp ascending
        const sortedTickers = [...tickers].sort((a, b) => a.timestamp - b.timestamp);
        const candles: Record<number, OhlcvData> = {};

        for (const ticker of sortedTickers) {
            // Determine bucket based on resolution
            // For '1m', bucket is timestamp rounded down to nearest 60s
            const bucketTime = Math.floor(ticker.timestamp / 60) * 60;

            if (!candles[bucketTime]) {
                candles[bucketTime] = {
                    time: bucketTime,
                    open: ticker.last,
                    high: ticker.last,
                    low: ticker.last,
                    close: ticker.last,
                    volume: 0
                };
            }

            const candle = candles[bucketTime];
            candle.high = Math.max(candle.high, ticker.last);
            candle.low = Math.min(candle.low, ticker.last);
            candle.close = ticker.last;
            candle.volume += (ticker.volume || 0); // Accumulate volume if available (often delta volume)
        }

        return Object.values(candles).sort((a, b) => a.time - b.time);
    }

    /**
     * Merges new candle data into an existing series, handling overlaps/updates.
     */
    mergeSeries(existing: OhlcvData[], incoming: OhlcvData[]): OhlcvData[] {
        if (existing.length === 0) return incoming;
        if (incoming.length === 0) return existing;

        const combined = [...existing];
        const lastExistingTime = existing[existing.length - 1].time;

        for (const candle of incoming) {
            if (candle.time > lastExistingTime) {
                combined.push(candle);
            } else if (candle.time === lastExistingTime) {
                // Update the last candle
                combined[combined.length - 1] = candle;
            }
        }
        
        return combined;
    }
}
