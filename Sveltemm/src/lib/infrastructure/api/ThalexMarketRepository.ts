import axios from 'axios';
import type { IMarketRepository } from '$lib/core/repositories/IMarketRepository';
import type { InstrumentInfo, OhlcvData, TickerSnapshot, VolumeBarData, ORBLevels, SignalData, StrategyConfig } from '$lib/core/domain/models';

export class ThalexMarketRepository implements IMarketRepository {
    private readonly baseUrl = '/api/v1';

    async getInstruments(): Promise<InstrumentInfo[]> {
        const { data } = await axios.get<InstrumentInfo[]>(`${this.baseUrl}/market/instruments`);
        return data;
    }

    async getHistory(symbol: string, start: number, end: number, resolution = '1m', venue?: string): Promise<OhlcvData[]> {
        const { data } = await axios.get<OhlcvData[]>(`${this.baseUrl}/market/history/${symbol}`, {
            params: { start, end, resolution, venue }
        });
        return data;
    }
    
    async getTicker(symbol: string, limit = 1, venue?: string): Promise<TickerSnapshot[]> {
        const { data } = await axios.get<TickerSnapshot[]>(`${this.baseUrl}/market/ticker/${symbol}`, {
            params: { limit, venue }
        });
        return data;
    }

    async getVolumeBars(symbol: string, threshold = 0.1, limit = 100, venue?: string): Promise<VolumeBarData[]> {
        const { data } = await axios.get<VolumeBarData[]>(`${this.baseUrl}/market/chart/${symbol}/volume-bars`, {
            params: { threshold, limit, venue }
        });
        return data;
    }

    async getTickBars(symbol: string, tickCount = 2500, limit = 100, venue?: string): Promise<VolumeBarData[]> {
        const { data } = await axios.get<VolumeBarData[]>(`${this.baseUrl}/market/chart/${symbol}/tick-bars`, {
            params: { tick_count: tickCount, limit, venue }
        });
        return data;
    }

    async getOpenRangeLevels(venue?: string): Promise<ORBLevels> {
        try {
            const { data } = await axios.get<ORBLevels>(`${this.baseUrl}/market/signals/open-range/levels`, {
                params: { venue }
            });
            return data;
        } catch {
            return {
                orh: null,
                orl: null,
                orm: null,
                day_dir: 0,
                up_targets: [],
                down_targets: [],
                up_signal: false,
                down_signal: false,
                session_active: false
            };
        }
    }

    async getSignalsHistory(symbol: string, type: string, limit = 100, venue?: string): Promise<SignalData[]> {
        const { data } = await axios.get<SignalData[]>(`${this.baseUrl}/signals/history`, {
            params: { symbol, type, limit, venue }
        });
        return data;
    }

    async syncMarketData(symbol: string, venue: string): Promise<void> {
        await axios.post(`${this.baseUrl}/market/sync`, { symbol, venue });
    }

    async getStrategyConfig(): Promise<StrategyConfig[]> {
        const { data } = await axios.get<StrategyConfig[]>(`${this.baseUrl}/config`);
        return data;
    }
}
