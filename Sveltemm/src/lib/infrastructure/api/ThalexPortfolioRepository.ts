import axios from 'axios';
import type { IPortfolioRepository } from '$lib/core/repositories/IPortfolioRepository';
import type { PositionData, PortfolioSummary, Execution } from '$lib/core/domain/models';

export class ThalexPortfolioRepository implements IPortfolioRepository {
    private readonly baseUrl = '/api/v1/portfolio';

    async getPositions(projectId = 'default', exchange?: string): Promise<PositionData[]> {
        const params: any = { project_id: projectId };
        // Backend might expect 'venue' or 'exchange'
        if (exchange && exchange !== 'All') {
             const normalized = exchange.toLowerCase();
             params.exchange = normalized;
             params.venue = normalized; 
        }

        console.log('[ThalexPortfolioRepository] Fetching positions with params:', params);

        try {
            const { data } = await axios.get<PositionData[]>(`${this.baseUrl}/positions`, {
                params 
            });
            return data;
        } catch (error) {
            console.error('[ThalexPortfolioRepository] Failed to fetch positions:', error);
            throw error;
        }
    }

    async getSummary(projectId = 'default', exchange?: string): Promise<PortfolioSummary> {
        const params: any = { project_id: projectId };
        // Backend might expect 'venue' or 'exchange'
        if (exchange && exchange !== 'All') {
            const normalized = exchange.toLowerCase();
            params.exchange = normalized;
            params.venue = normalized;
        }

        console.log('[ThalexPortfolioRepository] Fetching summary with params:', params);

        try {
            const { data } = await axios.get<PortfolioSummary>(`${this.baseUrl}/summary`, {
                params
            });
            console.log('[ThalexPortfolioRepository] Summary response:', data);
            return data;
        } catch (error) {
            console.error('[ThalexPortfolioRepository] Failed to fetch summary:', error);
            throw error;
        }
    }

    async getExecutions(start: number, end: number, symbol?: string): Promise<Execution[]> {
        const { data } = await axios.get<Execution[]>(`${this.baseUrl}/executions`, {
            params: { start, end, symbol }
        });
        return data;
    }
}
