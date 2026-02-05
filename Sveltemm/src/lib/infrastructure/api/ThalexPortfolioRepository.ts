import axios from 'axios';
import type { IPortfolioRepository } from '$lib/core/repositories/IPortfolioRepository';
import type { PositionData, PortfolioSummary, Execution } from '$lib/core/domain/models';

export class ThalexPortfolioRepository implements IPortfolioRepository {
    private readonly baseUrl = '/api/v1/portfolio';

    async getPositions(projectId = 'default', exchange?: string): Promise<PositionData[]> {
        const params: any = { projectId };
        if (exchange && exchange !== 'All') params.exchange = exchange;

        const { data } = await axios.get<PositionData[]>(`${this.baseUrl}/positions`, {
            params 
        });
        return data;
    }

    async getSummary(projectId = 'default', exchange?: string): Promise<PortfolioSummary> {
        const params: any = { projectId };
        if (exchange && exchange !== 'All') params.exchange = exchange;

        const { data } = await axios.get<PortfolioSummary>(`${this.baseUrl}/summary`, {
            params
        });
        return data;
    }

    async getExecutions(start: number, end: number, symbol?: string): Promise<Execution[]> {
        const { data } = await axios.get<Execution[]>(`${this.baseUrl}/executions`, {
            params: { start, end, symbol }
        });
        return data;
    }
}
