import { ThalexMarketRepository } from '$lib/infrastructure/api/ThalexMarketRepository';
import type { TickerSnapshot, InstrumentInfo, OhlcvData } from '$lib/core/domain/models';

const marketRepo = new ThalexMarketRepository(); 

export function createMarketStore() {
    let instruments = $state<InstrumentInfo[]>([]);
    let ticker = $state<TickerSnapshot[]>([]);
    let history = $state<OhlcvData[]>([]);
    let loading = $state(false);
    let error = $state<string | null>(null);

    return {
        get instruments() { return instruments; },
        get ticker() { return ticker; },
        get history() { return history; },
        get loading() { return loading; },
        get error() { return error; },

        async loadInstruments() {
            loading = true;
            error = null;
            try {
                instruments = await marketRepo.getInstruments();
            } catch (e: any) {
                error = e.message || 'Failed to load instruments';
                console.error(e);
            } finally {
                loading = false;
            }
        },

        async loadTicker(symbol: string) {
            try {
                const result = await marketRepo.getTicker(symbol);
                if (result.length > 0) {
                    const newTicker = result[0];
                    const existingIndex = ticker.findIndex(t => t.symbol === newTicker.symbol);
                    if (existingIndex !== -1) {
                        ticker[existingIndex] = newTicker;
                    } else {
                        ticker.push(newTicker);
                    }
                    // console.debug('[MarketStore] Ticker updated:', symbol, newTicker.last);
                }
            } catch (e: any) {
                console.error('[MarketStore] Failed to load ticker:', e);
                error = e.message;
            }
        },

        async loadHistory(symbol: string, start: number, end: number, resolution?: string) {
            loading = true;
            try {
                let data = await marketRepo.getHistory(symbol, start, end, resolution);
                console.log(`[MarketStore] Loaded history for ${symbol}:`, data?.length);
                history = data;
            } catch (e: any) {
                console.error('[MarketStore] History Error:', e);
                error = e.message || 'Failed to load history';
            } finally {
                loading = false;
            }
        }
    };
}
