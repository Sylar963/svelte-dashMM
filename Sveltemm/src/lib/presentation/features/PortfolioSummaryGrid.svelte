<script lang="ts">
  import type { PortfolioSummary } from '$lib/core/domain/models';

  interface Props {
    summary: PortfolioSummary | null;
  }
  let { summary }: Props = $props();

  function formatMoney(val: number | undefined) {
      if (val === undefined) return '0.00';
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);
  }

  function formatNumber(val: number | undefined) {
      if (val === undefined) return '0.00';
      return val.toFixed(2);
  }
</script>

<div class="summary-grid">
    <div class="metric-card">
        <div class="label">EQUITY</div>
        <div class="value">{formatMoney(summary?.equity)}</div>
    </div>
    <div class="metric-card">
        <div class="label">UNREALIZED PnL</div>
        <div class="value" class:pos={(summary?.unrealized_pnl ?? 0) >= 0} class:neg={(summary?.unrealized_pnl ?? 0) < 0}>
            {formatMoney(summary?.unrealized_pnl)}
        </div>
    </div>
    <div class="metric-card">
        <div class="label">DAILY PnL</div>
        <div class="value" class:pos={(summary?.daily_pnl ?? 0) >= 0} class:neg={(summary?.daily_pnl ?? 0) < 0}>
             {formatMoney(summary?.daily_pnl)}
        </div>
    </div>
    <div class="metric-card">
        <div class="label">MARGIN USAGE</div>
        <div class="value">{formatMoney(summary?.margin_used)} / {formatMoney(summary?.margin_available)}</div>
    </div>
</div>

<style>
    .summary-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 1px;
        background: var(--border-main);
        border-bottom: 1px solid var(--border-main);
    }

    .metric-card {
        background: var(--bg-surface);
        padding: 8px 12px;
        display: flex;
        flex-direction: column;
        gap: 4px;
    }

    .label {
        font-size: 9px;
        color: var(--text-muted);
        letter-spacing: 0.5px;
        font-weight: 700;
    }

    .value {
        font-size: 13px;
        font-weight: 700;
        font-family: var(--font-mono);
        color: var(--text-main);
    }

    .pos { color: var(--primary); }
    .neg { color: var(--danger); }
</style>
