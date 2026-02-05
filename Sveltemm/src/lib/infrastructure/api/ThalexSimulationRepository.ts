import axios from 'axios';
import type { ISimulationRepository } from '$lib/core/repositories/ISimulationRepository';
import type { BotConfig, SimRunSummary, SimulationConfig, SimEdgeMetric, SimDecayMetric, SimEquityPoint, SimFill } from '$lib/core/domain/models';

export class ThalexSimulationRepository implements ISimulationRepository {
    private readonly baseUrl = '/api/v1/simulation';

    async start(config: BotConfig | SimulationConfig): Promise<SimRunSummary> {
        const payload = { ...config };
        
        if ('start_date' in payload && typeof payload.start_date === 'string') {
            payload.start_date = Math.floor(new Date(payload.start_date).getTime() / 1000) as any;
        }
        if ('end_date' in payload && typeof payload.end_date === 'string') {
            payload.end_date = Math.floor(new Date(payload.end_date).getTime() / 1000) as any;
        }

        const { data } = await axios.post<SimRunSummary>(`${this.baseUrl}/start`, payload);
        return data;
    }

    async stop(): Promise<void> {
        await axios.post(`${this.baseUrl}/stop`);
    }

    async updateConfig(config: Partial<BotConfig>): Promise<BotConfig> {
        const { data } = await axios.patch<BotConfig>(`${this.baseUrl}/config`, config);
        return data;
    }

    async getStatus(): Promise<SimRunSummary | null> {
        try {
            const { data } = await axios.get<SimRunSummary>(`${this.baseUrl}/status`);
            return data;
        } catch {
            return null;
        }
    }

    async getRuns(): Promise<SimRunSummary[]> {
        const { data } = await axios.get<SimRunSummary[]>(`${this.baseUrl}/runs`);
        return data;
    }

    async getStats(runId: string): Promise<{ edge: SimEdgeMetric[], decay: SimDecayMetric[] }> {
        const { data } = await axios.get<{ edge: SimEdgeMetric[], decay: SimDecayMetric[] }>(`${this.baseUrl}/${runId}/stats`);
        return data;
    }

    async getEquity(runId: string): Promise<SimEquityPoint[]> {
        const { data } = await axios.get<SimEquityPoint[]>(`${this.baseUrl}/${runId}/equity`);
        return data;
    }

    async getFills(runId: string): Promise<SimFill[]> {
        const { data } = await axios.get<SimFill[]>(`${this.baseUrl}/${runId}/fills`);
        return data;
    }
}
