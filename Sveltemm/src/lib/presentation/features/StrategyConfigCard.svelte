<script lang="ts">
  import type { StrategyConfig } from '$lib/core/domain/models';

  interface Props {
      config: StrategyConfig;
  }
  let { config }: Props = $props();
</script>

<div class="strategy-card" class:custom={config.is_custom}>
    <div class="header">
        <span class="venue-name">{config.venue}</span>
        {#if config.is_custom}
            <span class="badge">CUSTOM</span>
        {/if}
    </div>
    
    <div class="params-grid">
        <div class="param">
            <span class="label">GAMMA</span>
            <span class="value">{config.gamma}</span>
        </div>
        <div class="param">
            <span class="label">VOL</span>
            <span class="value">{config.volatility}%</span>
        </div>
        <div class="param">
            <span class="label">MAX POS</span>
            <span class="value">{config.position_limit}</span>
        </div>
        <div class="param">
            <span class="label">SIZE</span>
            <span class="value">{config.order_size}</span>
        </div>
    </div>
</div>

<style>
    .strategy-card {
        background: rgba(255, 255, 255, 0.02);
        border: 1px solid var(--border-main);
        border-radius: var(--radius-sm);
        padding: 8px;
        display: flex;
        flex-direction: column;
        gap: 6px;
    }

    .strategy-card.custom {
        border-color: var(--primary);
        background: rgba(0, 255, 157, 0.05);
    }

    .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2px;
    }

    .venue-name {
        font-size: 11px;
        font-weight: 700;
        color: var(--text-main);
    }

    .badge {
        font-size: 9px;
        background: var(--primary);
        color: var(--bg-deep);
        padding: 1px 4px;
        border-radius: 2px;
        font-weight: 700;
    }

    .params-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 4px 8px;
    }

    .param {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .label {
        font-size: 9px;
        color: var(--text-muted);
    }

    .value {
        font-size: 10px;
        font-family: var(--font-mono);
        color: var(--text-main);
    }
</style>
