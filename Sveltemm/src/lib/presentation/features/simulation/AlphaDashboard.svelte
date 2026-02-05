<script lang="ts">
  import type { SimRunSummary, SimEdgeMetric, SimDecayMetric } from '$lib/core/domain/models';

  interface Props {
      summary: SimRunSummary | null;
      edgeMetrics: SimEdgeMetric[];
      decayMetrics: SimDecayMetric[];
  }
  let { summary, edgeMetrics, decayMetrics }: Props = $props();

  function formatPct(val: number) {
      return (val * 100).toFixed(2) + '%';
  }

  function formatNum(val: number) {
      return val.toFixed(2);
  }
</script>

<div class="alpha-dashboard">
    {#if summary}
        <div class="stats-row">
            <div class="card">
                <span class="label">SHARPE</span>
                <span class="value">{formatNum(summary.sharpe)}</span>
            </div>
            <div class="card">
                <span class="label">RETURN</span>
                <span class="value" class:pos={summary.return >= 0} class:neg={summary.return < 0}>
                    {formatPct(summary.return)}
                </span>
            </div>
        </div>
    {/if}

    <div class="metrics-grid">
        <div class="metric-block">
            <h4>ALPHA DECAY (Mark-to-Market)</h4>
            <div class="decay-list">
                {#each decayMetrics as metric}
                    <div class="decay-item">
                        <span class="window">{metric.window}</span>
                        <div class="bar-container">
                            <div class="bar" style="width: {Math.min(Math.abs(metric.decay) * 5000, 100)}%; background: {metric.decay >= 0 ? 'var(--primary)' : 'var(--danger)'}"></div>
                        </div>
                        <span class="val">{metric.decay.toFixed(5)}</span>
                    </div>
                {/each}
                {#if decayMetrics.length === 0}
                    <div class="no-data">No decay metrics available</div>
                {/if}
            </div>
        </div>
        
        <div class="metric-block">
            <h4>AVG EDGE CAPTURE</h4>
             {#if edgeMetrics.length > 0}
                <div class="edge-val">
                    {edgeMetrics[edgeMetrics.length - 1].edge.toFixed(4)} bps
                </div>
             {:else}
                <div class="no-data">No edge data</div>
             {/if}
        </div>
    </div>
</div>

<style>
    .alpha-dashboard {
        padding: var(--space-md);
        display: flex;
        flex-direction: column;
        gap: var(--space-md);
        height: 100%;
        overflow-y: auto;
    }

    .stats-row {
        display: flex;
        gap: var(--space-md);
    }

    .card {
        background: var(--bg-surface);
        padding: 12px 16px;
        border: 1px solid var(--border-main);
        border-radius: var(--radius-sm);
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 4px;
    }

    .label {
        font-size: 10px;
        color: var(--text-muted);
        font-weight: 700;
    }

    .value {
        font-size: 18px;
        font-family: var(--font-mono);
        font-weight: 700;
    }

    .pos { color: var(--primary); }
    .neg { color: var(--danger); }

    .metrics-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: var(--space-md);
    }

    .metric-block {
        background: var(--bg-deep);
        border: 1px solid var(--border-main);
        padding: 12px;
        border-radius: var(--radius-sm);
    }

    h4 {
        margin: 0 0 12px 0;
        font-size: 11px;
        color: var(--text-muted);
        text-transform: uppercase;
    }

    .decay-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }

    .decay-item {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 11px;
    }

    .window {
        width: 30px;
        color: var(--text-muted);
    }

    .bar-container {
        flex: 1;
        height: 4px;
        background: rgba(255,255,255,0.1);
        border-radius: 2px;
        overflow: hidden;
    }

    .bar {
        height: 100%;
    }

    .val {
        font-family: var(--font-mono);
        width: 50px;
        text-align: right;
    }

    .edge-val {
        font-size: 24px;
        font-weight: 700;
        color: var(--term-gold);
        text-align: center;
        padding: 20px 0;
    }

    .no-data {
        font-size: 11px;
        color: var(--text-muted);
        font-style: italic;
    }
</style>
