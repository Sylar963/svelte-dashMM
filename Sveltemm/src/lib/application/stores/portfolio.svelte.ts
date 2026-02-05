import { ThalexPortfolioRepository } from '$lib/infrastructure/api/ThalexPortfolioRepository';
import type { PositionData, PortfolioSummary, Execution } from '$lib/core/domain/models';

const portfolioRepo = new ThalexPortfolioRepository();

export function createPortfolioStore() {
    let positions = $state<PositionData[]>([]);
    let executions = $state<Execution[]>([]);
    let summary = $state<PortfolioSummary | null>(null);
    let loading = $state(false);
    let error = $state<string | null>(null);

    return {
        get positions() { return positions; },
        get executions() { return executions; },
        get summary() { return summary; },
        get loading() { return loading; },
        get error() { return error; },

        async loadPositions(projectId?: string, exchange?: string) {
            loading = true;
            try {
                positions = await portfolioRepo.getPositions(projectId, exchange);
            } catch (e: any) {
                error = e.message || 'Failed to load positions';
                console.error(e);
            } finally {
                loading = false;
            }
        },

        async loadSummary(projectId?: string, exchange?: string) {
            try {
                summary = await portfolioRepo.getSummary(projectId, exchange);
            } catch (e: any) {
                console.error(e);
            }
        },

        async loadExecutions(start: number, end: number, symbol?: string) {
            try {
                executions = await portfolioRepo.getExecutions(start, end, symbol);
            } catch (e: any) {
                console.error('Failed to load executions:', e);
            }
        }
    };
}
