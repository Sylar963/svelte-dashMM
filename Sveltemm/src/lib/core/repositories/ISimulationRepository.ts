import type { BotConfig, SimRunSummary, SimulationConfig, SimEdgeMetric, SimDecayMetric, SimEquityPoint, SimFill } from '../domain/models';

export interface ISimulationRepository {
    start(config: BotConfig | SimulationConfig): Promise<SimRunSummary>;
    stop(): Promise<void>;
    updateConfig(config: Partial<BotConfig>): Promise<BotConfig>;
    getStatus(): Promise<SimRunSummary | null>;
    getRuns(): Promise<SimRunSummary[]>;
    getStats(runId: string): Promise<{ edge: SimEdgeMetric[], decay: SimDecayMetric[] }>;
    getEquity(runId: string): Promise<SimEquityPoint[]>;
    getFills(runId: string): Promise<SimFill[]>;
}
