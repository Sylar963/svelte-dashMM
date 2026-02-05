<script lang="ts">
  import { ThalexSimulationRepository } from '$lib/infrastructure/api/ThalexSimulationRepository';
  import type { SimulationConfig, SimRunSummary } from '$lib/core/domain/models';

  interface Props {
      onSimulationStart?: (runId: string) => Promise<void> | void;
  }
  let { onSimulationStart }: Props = $props();

  const repo = new ThalexSimulationRepository();
  let isLoading = $state(false);
  let error = $state<string | null>(null);

  let formState = $state<SimulationConfig>({
      symbol: 'BTC-PERPETUAL',
      venue: 'Thalex',
      start_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      end_date: new Date().toISOString().split('T')[0],
      initial_balance: 10000
  });

  async function handleStart() {
      isLoading = true;
      error = null;
      try {
          const run = await repo.start(formState);
          if (onSimulationStart) {
              await onSimulationStart(run.run_id);
          }
      } catch (e: any) {
          error = e.message || 'Failed to start simulation';
      } finally {
          isLoading = false;
      }
  }
</script>

<div class="launcher-panel">
    <h3>NEW BACKTEST</h3>
    
    <div class="form-group">
        <label for="symbol">SYMBOL</label>
        <input id="symbol" type="text" bind:value={formState.symbol} />
    </div>

    <div class="form-group">
        <label for="venue">VENUE</label>
        <select id="venue" bind:value={formState.venue}>
            <option value="Thalex">Thalex</option>
            <option value="Bybit">Bybit</option>
            <option value="Binance">Binance</option>
            <option value="Hyperliquid">Hyperliquid</option>
        </select>
    </div>

    <div class="row">
        <div class="form-group">
            <label for="start">START DATE</label>
            <input id="start" type="date" bind:value={formState.start_date} />
        </div>
        <div class="form-group">
            <label for="end">END DATE</label>
            <input id="end" type="date" bind:value={formState.end_date} />
        </div>
    </div>

    <div class="form-group">
        <label for="balance">INITIAL BALANCE</label>
        <input id="balance" type="number" bind:value={formState.initial_balance} />
    </div>

    {#if error}
        <div class="error-msg">{error}</div>
    {/if}

    <button onclick={handleStart} disabled={isLoading}>
        {isLoading ? 'STARTING...' : 'RUN SIMULATION'}
    </button>
</div>

<style>
    .launcher-panel {
        padding: 20px;
        background: var(--bg-surface);
        border: 1px solid var(--border-main);
        border-radius: var(--radius-md);
        width: 300px;
        display: flex;
        flex-direction: column;
        gap: 16px;
    }

    h3 {
        margin: 0;
        font-size: 14px;
        color: var(--text-main);
        letter-spacing: 1px;
    }

    .form-group {
        display: flex;
        flex-direction: column;
        gap: 6px;
    }

    .row {
        display: flex;
        gap: 12px;
    }

    label {
        font-size: 10px;
        color: var(--text-muted);
        font-weight: 700;
    }

    input, select {
        padding: 8px;
        background: var(--bg-deep);
        border: 1px solid var(--border-main);
        color: var(--text-main);
        border-radius: var(--radius-sm);
        font-family: var(--font-mono);
        font-size: 12px;
    }

    button {
        background: var(--primary);
        color: var(--bg-deep);
        border: none;
        padding: 10px;
        border-radius: var(--radius-sm);
        font-weight: 700;
        font-size: 12px;
        cursor: pointer;
        margin-top: 8px;
        transition: opacity 0.2s;
    }

    button:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    .error-msg {
        color: var(--danger);
        font-size: 11px;
    }
</style>
