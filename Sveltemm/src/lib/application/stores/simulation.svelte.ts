import { ThalexSimulationRepository } from '$lib/infrastructure/api/ThalexSimulationRepository';
import type { BotConfig, SimRunSummary } from '$lib/core/domain/models';

const simRepo = new ThalexSimulationRepository();

export function createSimulationStore() {
    let status = $state<SimRunSummary | null>(null);
    let config = $state<BotConfig>({
        spread_factor: 1.0,
        hedging_enabled: true,
        max_position: 10.0,
        model_params: {}
    });
    let isRunning = $state(false);

    return {
        get status() { return status; },
        get config() { return config; },
        get isRunning() { return isRunning; },

        async start() {
            try {
                const res = await simRepo.start(config);
                status = res;
                isRunning = true;
            } catch (e) {
                console.error(e);
            }
        },

        async stop() {
            try {
                await simRepo.stop();
                isRunning = false;
            } catch (e) {
                console.error(e);
            }
        },

        async updateConfig(newConfig: Partial<BotConfig>) {
            try {
                const res = await simRepo.updateConfig(newConfig);
                config = res;
            } catch (e) {
                console.error(e);
            }
        },
        
        async checkStatus() {
            const res = await simRepo.getStatus();
            if (res && res.status === 'running') {
                status = res;
                isRunning = true;
            } else {
                isRunning = false;
            }
        }
    };
}
