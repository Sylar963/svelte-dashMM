import type { PositionData, PortfolioSummary } from '../domain/models';

export interface IPortfolioRepository {
    getPositions(projectId?: string, exchange?: string): Promise<PositionData[]>;
    getSummary(projectId?: string, exchange?: string): Promise<PortfolioSummary>;
}
