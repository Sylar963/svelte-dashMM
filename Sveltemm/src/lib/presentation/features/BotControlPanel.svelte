<script lang="ts">
  import { Play, Square, Settings2, Info, Terminal, Activity } from 'lucide-svelte';
  import { createSimulationStore } from '$lib/application/stores/simulation.svelte';
  import { ThalexMarketRepository } from '$lib/infrastructure/api/ThalexMarketRepository';
  import type { TickerSnapshot, StrategyConfig } from '$lib/core/domain/models';
  import { onMount } from 'svelte';

  interface Props {
    activeSymbol?: string;
    lastTicker?: TickerSnapshot;
  }

  let { activeSymbol = 'BTC-PERPETUAL', lastTicker }: Props = $props();

  const simStore = createSimulationStore();
  const marketRepo = new ThalexMarketRepository();
  
  let activeTab = $state<'PRODUCTION' | 'SIMULATION'>('PRODUCTION');
  let strategyConfigs = $state<StrategyConfig[]>([]);

  let isCliRunning = $derived.by(() => {
    if (!lastTicker) return false;
    const now = Date.now() / 1000;
    const diff = now - lastTicker.timestamp;
    return diff < 15; 
  });

  onMount(() => {
    loadStrategyConfigs();
    const interval = setInterval(loadStrategyConfigs, 10000);
    return () => clearInterval(interval);
  });

  async function loadStrategyConfigs() {
      try {
          strategyConfigs = await marketRepo.getStrategyConfig();
      } catch (e) {
          console.error('Failed to load strategy configs', e);
      }
  }

  function handleStart() {
    simStore.start();
  }

  function handleStop() {
    simStore.stop();
  }
</script>

<div class="panel-container">
  <div class="tabs">
    <button 
      class="tab-btn {activeTab === 'PRODUCTION' ? 'active' : ''}"
      onclick={() => activeTab = 'PRODUCTION'}
    >
      PRODUCTION
    </button>
    <button 
      class="tab-btn {activeTab === 'SIMULATION' ? 'active' : ''}"
      onclick={() => activeTab = 'SIMULATION'}
    >
      SIMULATION
    </button>
  </div>

  <div class="content-area">
    {#if activeTab === 'PRODUCTION'}
      <div class="prod-view">
        <div class="status-card {isCliRunning ? 'running' : 'offline'}">
          <div class="status-icon">
            <Terminal size={18} />
          </div>
          <div class="status-info">
            <span class="status-label">CLI BOT STATUS</span>
            <span class="status-value">{isCliRunning ? 'RUNNING' : 'OFFLINE'}</span>
          </div>
        </div>

        <div class="info-row">
          <span class="label">TARGET</span>
          <span class="value">{activeSymbol}</span>
        </div>

        <div class="info-row">
          <span class="label">HEARTBEAT</span>
          <span class="value">
            {lastTicker ? new Date(lastTicker.timestamp * 1000).toLocaleTimeString() : '---'}
            {#if lastTicker}
              <span class="debug-age" style="font-size: 9px; color: var(--term-dim); margin-left: 4px;">
                ({((Date.now() / 1000) - lastTicker.timestamp).toFixed(1)}s ago)
              </span>
            {/if}
          </span>
        </div>

        <div class="divider"></div>

        <div class="strategy-list">
            <div class="section-header">
                <Settings2 size={12} />
                <span>VENUE PARAMETERS</span>
            </div>
            
            {#each strategyConfigs as config}
                <div class="strategy-card" class:custom={config.is_custom}>
                    <div class="card-header">
                        <span class="venue">{config.venue}</span>
                        {#if config.is_custom}
                            <span class="badge">CUSTOM</span>
                        {/if}
                    </div>
                    <div class="card-grid">
                        <div class="stat">
                            <span class="k">GAMMA</span>
                            <span class="v">{config.gamma.toFixed(2)}</span>
                        </div>
                        <div class="stat">
                            <span class="k">VOL</span>
                            <span class="v">{(config.volatility * 100).toFixed(1)}%</span>
                        </div>
                        <div class="stat">
                            <span class="k">POS LIM</span>
                            <span class="v">{config.position_limit}</span>
                        </div>
                         <div class="stat">
                            <span class="k">SIZE</span>
                            <span class="v">{config.order_size}</span>
                        </div>
                    </div>
                </div>
            {:else}
                <div class="loading-params">Waiting for strategy config...</div>
            {/each}
        </div>

        <div class="divider"></div>

        <div class="note">
          <Info size={12} />
          <span>Production bot is controlled via CLI. Dashboard is in monitoring mode.</span>
        </div>
      </div>
    {:else}
      <div class="sim-view">
        <div class="control-row execution">
          <button 
            class="state-btn {simStore.isRunning ? 'active running' : ''}" 
            onclick={handleStart}
          >
            <Play size={14} fill={simStore.isRunning ? 'currentColor' : 'none'} />
            START
          </button>
          <button 
            class="state-btn { !simStore.isRunning ? 'active stopped' : ''}" 
            onclick={handleStop}
          >
            <Square size={14} fill={!simStore.isRunning ? 'currentColor' : 'none'} />
            STOP
          </button>
        </div>

        <div class="divider"></div>

        <div class="params-section">
          <div class="section-header">
            <Settings2 size={12} />
            <span>STRATEGY PARAMETERS</span>
          </div>

          <div class="param-input-group">
            <div class="input-item">
              <label for="spread">SPREAD FACTOR</label>
              <div class="nano-input">
                <input 
                  id="spread"
                  type="number" 
                  step="0.1" 
                  bind:value={simStore.config.spread_factor} 
                  onchange={() => simStore.updateConfig({ spread_factor: simStore.config.spread_factor })}
                />
                <span class="unit">X</span>
              </div>
            </div>
            <div class="input-item">
              <label for="max-pos">MAX POSITION</label>
              <div class="nano-input">
                <input 
                  id="max-pos"
                  type="number" 
                  bind:value={simStore.config.max_position}
                  onchange={() => simStore.updateConfig({ max_position: simStore.config.max_position })}
                />
                <span class="unit">BTC</span>
              </div>
            </div>
          </div>

          <div class="input-item checkbox">
            <label>
              <input 
                type="checkbox" 
                bind:checked={simStore.config.hedging_enabled} 
                onchange={() => simStore.updateConfig({ hedging_enabled: simStore.config.hedging_enabled })}
              />
              ENABLE DYNAMIC HEDGING
            </label>
          </div>
        </div>

        <div class="divider"></div>

        <div class="stats-section">
          <div class="section-header">
            <Activity size={12} />
            <span>REAL-TIME METRICS</span>
          </div>
          <div class="metrics-grid">
            <div class="metric">
              <span class="label">STATUS</span>
              <span class="value {simStore.isRunning ? 'up' : ''}">{simStore.isRunning ? 'RUNNING' : 'STOPPED'}</span>
            </div>
            <div class="metric">
              <span class="label">SHARPE</span>
              <span class="value">{simStore.status?.sharpe.toFixed(2) || '0.00'}</span>
            </div>
            <div class="metric">
              <span class="label">RETURN</span>
              <span class="value">{simStore.status?.return.toFixed(2) || '0.00'}%</span>
            </div>
            <div class="metric">
              <span class="label">RUN ID</span>
              <span class="value">{simStore.status?.run_id.slice(0,6) || '---'}</span>
            </div>
          </div>
        </div>
      </div>
    {/if}
  </div>
</div>

<style>
  .panel-container {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
  }

  .tabs {
    display: flex;
    background: var(--bg-surface);
    border-bottom: 1px solid var(--border-main);
  }

  .tab-btn {
    flex: 1;
    background: transparent;
    border: none;
    color: var(--text-muted);
    font-size: 10px;
    font-weight: 700;
    padding: 8px;
    cursor: pointer;
    border-bottom: 2px solid transparent;
    transition: all 0.2s;
  }

  .tab-btn:hover {
    color: var(--text-main);
    background: rgba(255, 255, 255, 0.02);
  }

  .tab-btn.active {
    color: var(--primary);
    border-bottom-color: var(--primary);
    background: rgba(0, 255, 157, 0.05);
  }

  .content-area {
    flex: 1;
    overflow-y: auto;
    padding: var(--space-sm);
  }

  /* Production View Styles */
  .prod-view {
    display: flex;
    flex-direction: column;
    gap: var(--space-md);
  }

  .status-card {
    display: flex;
    align-items: center;
    gap: var(--space-md);
    padding: var(--space-md);
    border-radius: var(--radius-sm);
    border: 1px solid var(--border-dim);
    background: rgba(255, 255, 255, 0.02);
  }

  .status-card.running {
    border-color: var(--primary);
    background: rgba(0, 255, 157, 0.05);
  }

  .status-card.running .status-value,
  .status-card.running .status-icon {
    color: var(--primary);
  }

  .status-card.offline {
    border-color: var(--danger);
    background: rgba(255, 59, 48, 0.05);
  }

  .status-card.offline .status-value,
  .status-card.offline .status-icon {
    color: var(--danger);
  }

  .status-info {
    display: flex;
    flex-direction: column;
  }

  .status-label {
    font-size: 9px;
    color: var(--text-muted);
    letter-spacing: 1px;
  }

  .status-value {
    font-size: 14px;
    font-weight: 700;
  }

  .info-row {
    display: flex;
    justify-content: space-between;
    font-size: 11px;
  }

  .info-row .label { color: var(--text-muted); }
  .info-row .value { color: var(--text-main); font-family: var(--font-mono); }

  .note {
    display: flex;
    gap: 8px;
    font-size: 10px;
    color: var(--text-muted);
    background: rgba(255, 193, 7, 0.1);
    padding: 8px;
    border-radius: var(--radius-xs);
    align-items: flex-start;
  }

  /* Simulation View Styles (Reused) */
  .sim-view {
    display: flex;
    flex-direction: column;
    gap: var(--space-md);
  }

  .control-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--space-sm);
  }

  .state-btn {
    height: 36px;
    border: 1px solid var(--border-main);
    background: var(--bg-deep);
    color: var(--text-muted);
    border-radius: var(--radius-sm);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    font-weight: 700;
    font-size: 12px;
    cursor: pointer;
    transition: all 0.2s;
  }

  .state-btn.active.running {
    background: var(--primary-dim);
    border-color: var(--primary);
    color: var(--primary);
    box-shadow: 0 0 10px rgba(0, 255, 157, 0.1);
  }

  .state-btn.active.stopped {
    background: var(--danger-dim);
    border-color: var(--danger);
    color: var(--danger);
  }

  .divider {
    height: 1px;
    background: var(--border-main);
  }

  .section-header {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 10px;
    color: var(--term-gold);
    font-weight: 700;
    margin-bottom: var(--space-sm);
    letter-spacing: 0.5px;
  }

  .param-input-group {
    display: grid;
    gap: var(--space-sm);
    margin-bottom: var(--space-md);
  }

  .input-item label {
    display: block;
    font-size: 10px;
    color: var(--text-muted);
    margin-bottom: 4px;
  }

  .nano-input {
    display: flex;
    background: var(--bg-deep);
    border: 1px solid var(--border-main);
    border-radius: var(--radius-xs);
    padding: 0 6px;
    height: 28px;
    align-items: center;
    overflow: hidden;
  }

  .nano-input input {
    background: transparent;
    border: none;
    color: var(--text-main);
    font-family: var(--font-mono);
    font-size: 12px;
    flex: 1;
    outline: none;
    width: 0;
  }

  .unit {
    font-size: 10px;
    color: var(--term-dim);
  }

  .checkbox {
    font-size: 11px;
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--text-main);
  }

  .metrics-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .metric {
    display: flex;
    flex-direction: column;
    background: rgba(255, 255, 255, 0.02);
    padding: 6px;
    border-radius: var(--radius-xs);
    border: 1px solid var(--border-light);
  }

  .metric .label {
    font-size: 9px;
    color: var(--text-muted);
  }

  .metric .value {
    font-size: 13px;
    font-weight: 700;
  }

  .up { color: var(--primary); }

  .strategy-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
  }

  .strategy-card {
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid var(--border-light);
      border-radius: var(--radius-sm);
      padding: 8px;
  }

  .strategy-card.custom {
      border-color: rgba(59, 130, 246, 0.4);
      background: rgba(59, 130, 246, 0.05);
  }

  .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 6px;
  }

  .venue {
      font-weight: 700;
      color: var(--text-main);
      font-size: 11px;
  }

  .badge {
      font-size: 9px;
      padding: 1px 4px;
      background: rgba(59, 130, 246, 0.2);
      color: #60a5fa;
      border-radius: 2px;
      font-weight: 700;
  }

  .card-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 4px;
  }

  .stat {
      display: flex;
      justify-content: space-between;
      font-size: 10px;
  }

  .k { color: var(--text-muted); }
  .v { color: var(--text-main); font-family: var(--font-mono); }

  .loading-params {
      font-size: 10px;
      color: var(--text-muted);
      font-style: italic;
      text-align: center;
  }
</style>
