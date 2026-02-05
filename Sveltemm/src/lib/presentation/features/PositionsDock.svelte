<script lang="ts">
  import type { PositionData } from '$lib/core/domain/models';

  interface Props {
    positions: PositionData[];
    onSelect?: (symbol: string) => void;
  }

  let { positions = [], onSelect }: Props = $props();

  function formatPrice(val: number) {
    return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2 }).format(val);
  }

  function formatSize(val: number) {
    return val.toFixed(2);
  }
</script>

<div class="table-container">
  <table class="terminal-table">
    <thead>
      <tr>
        <th>SYMBOL</th>
        <th>EXCH</th>
        <th class="right">SIZE</th>
        <th class="right">ENTRY</th>
        <th class="right">MARK</th>
        <th class="right">uPnL (USD)</th>
        <th class="right">DELTA</th>
        <th class="right">GAMMA</th>
        <th class="right">THETA</th>
      </tr>
    </thead>
    <tbody>
      {#each positions as pos (pos.symbol)}
        <tr 
          class={pos.unrealized_pnl >= 0 ? 'row-up' : 'row-down'} 
          onclick={() => onSelect?.(pos.symbol)}
          class:clickable={!!onSelect}
        >
          <td class="symbol-cell">{pos.symbol}</td>
          <td class="exchange-cell">{pos.exchange?.toUpperCase() || '-'}</td>
          <td class="right mono">{formatSize(pos.size)}</td>
          <td class="right mono">{formatPrice(pos.entry_price)}</td>
          <td class="right mono">{formatPrice(pos.mark_price)}</td>
          <td class="right mono pnl-cell">
            {pos.unrealized_pnl >= 0 ? '+' : ''}{formatPrice(pos.unrealized_pnl)}
          </td>
          <td class="right mono">{pos.delta.toFixed(3)}</td>
          <td class="right mono">{pos.gamma.toFixed(4)}</td>
          <td class="right mono">{pos.theta.toFixed(1)}</td>
        </tr>
      {:else}
        <tr class="empty-row">
          <td colspan="9">NO ACTIVE POSITIONS DETECTED</td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>

<style>
  .table-container {
    width: 100%;
    height: 100%;
    background: var(--bg-surface);
    overflow: auto; 
  }

  .terminal-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 11px; /* Slightly smaller for density */
    table-layout: fixed; /* Crucial for alignment */
  }

  .terminal-table th {
    height: 28px;
    background: var(--bg-header);
    color: var(--term-dim);
    font-weight: 700;
    font-size: 10px;
    text-align: left;
    padding: 0 10px;
    border-bottom: 1px solid var(--border-main);
    white-space: nowrap;
    position: sticky;
    top: 0;
    z-index: 10;
  }

  .terminal-table td {
    padding: 6px 10px;
    border-bottom: 1px solid var(--border-light);
    white-space: nowrap;
    cursor: default;
  }

  /* Specific column widths for alignment */
  th:nth-child(1), td:nth-child(1) { width: 120px; } /* SYMBOL */
  th:nth-child(2), td:nth-child(2) { width: 80px; }  /* EXCH */
  th:nth-child(3), td:nth-child(3) { width: 80px; }  /* SIZE */
  

  .right { text-align: right; }
  .mono { font-family: var(--font-mono); }

  .symbol-cell {
    color: var(--term-gold);
    font-weight: 700;
  }

  .exchange-cell {
    color: var(--text-muted);
    font-size: 9px;
    letter-spacing: 0.5px;
  }

  .row-up .pnl-cell { color: var(--primary); }
  .row-down .pnl-cell { color: var(--danger); }

  .empty-row td {
    height: 100px;
    text-align: center;
    color: var(--term-dim);
    font-style: italic;
    letter-spacing: 1px;
  }

  tr.clickable:hover {
    background: rgba(255, 255, 255, 0.05);
    cursor: pointer;
  }
</style>
