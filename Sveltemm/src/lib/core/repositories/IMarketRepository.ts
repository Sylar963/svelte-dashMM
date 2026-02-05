import type { InstrumentInfo, OhlcvData, TickerSnapshot, SignalData, StrategyConfig } from '../domain/models';
 
export interface IMarketRepository {
    getInstruments(): Promise<InstrumentInfo[]>;
    getHistory(symbol: string, start: number, end: number, resolution?: string, venue?: string): Promise<OhlcvData[]>;
    getTicker(symbol: string, limit?: number, venue?: string): Promise<TickerSnapshot[]>;
    getSignalsHistory(symbol: string, type: string, limit?: number, venue?: string): Promise<SignalData[]>;
    syncMarketData(symbol: string, venue: string): Promise<void>;
    getStrategyConfig(): Promise<StrategyConfig[]>;
}
