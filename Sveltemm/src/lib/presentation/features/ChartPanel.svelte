<script lang="ts">
  import { Chart, Svg, Axis, Area, Tooltip, Highlight, Points } from 'layerchart';
  import { scaleTime } from 'd3-scale';
  import type { OhlcvData, Execution } from '$lib/core/domain/models';

  interface Props {
    data: OhlcvData[];
    executions?: Execution[];
  }

  let { data = [], executions = [] }: Props = $props();

  let chartData = $derived(data.map(d => ({
    ...d,
    date: new Date(d.time * 1000)
  })));

  let executionPoints = $derived(executions.map(e => ({
    date: new Date(e.timestamp * 1000),
    value: e.price,
    ...e
  })));
</script>

<div class="chart-wrapper">
  {#if chartData.length > 0}
    <Chart
      data={chartData}
      x="date"
      xScale={scaleTime()}
      y={['low', 'high']}
      padding={{ top: 20, right: 50, bottom: 20, left: 20 }}
    >
      <Svg>
        <Axis placement="bottom" grid />
        <Axis placement="right" grid />
        
        <Area 
          y="high"
          baseline="low"
          class="price-range"
          tweened={{ duration: 0 }}
        />
        
        <Area 
          y="close"
          class="price-line"
          line={{ class: 'stroke-primary', strokeWidth: 2 }}
          tweened={{ duration: 0 }}
        />

        <Highlight area />
        
        {#if executionPoints.length > 0}
            <Points 
            data={executionPoints.filter(d => d.side === 'buy')}
            x="date"
            y="value"
            r={5}
            class="marker-buy"
            />
            <Points 
            data={executionPoints.filter(d => d.side === 'sell')}
            x="date"
            y="value"
            r={5}
            class="marker-sell"
            />
        {/if}

      </Svg>
      <Tooltip.Root let:data>
        <div class="tooltip-content">
          <div>T: {data.date.toLocaleTimeString()}</div>
          <div>O: {data.open.toFixed(2)}</div>
          <div>H: {data.high.toFixed(2)}</div>
          <div>L: {data.low.toFixed(2)}</div>
          <div>C: {data.close.toFixed(2)}</div>
        </div>
      </Tooltip.Root>
    </Chart>
  {:else}
    <div class="no-data">WAITING FOR MARKET DATA...</div>
  {/if}
</div>

<style>
  .chart-wrapper {
    width: 100%;
    height: 100%;
    background: var(--bg-deep);
    position: relative;
    overflow: hidden;
  }

  .no-data {
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--term-dim);
    font-size: 11px;
    letter-spacing: 2px;
  }

  :global(.chart-wrapper .axis text) {
    fill: var(--text-muted);
    font-size: 10px;
  }
  
  :global(.chart-wrapper .axis line) {
    stroke: var(--border-light);
  }

  :global(.stroke-primary) {
    stroke: var(--primary);
  }

  :global(.price-range) {
    fill: rgba(0, 255, 157, 0.1);
    stroke: none;
  }

  :global(.price-line) {
    fill: none;
  }

  :global(.marker-buy) {
    fill: var(--primary);
    stroke: var(--bg-deep);
    stroke-width: 1.5px;
  }

  :global(.marker-sell) {
    fill: var(--danger);
    stroke: var(--bg-deep);
    stroke-width: 1.5px;
  }

  .tooltip-content {
    background: var(--bg-surface);
    border: 1px solid var(--border-main);
    padding: 8px;
    font-size: 10px;
    color: var(--text-main);
    pointer-events: none;
    box-shadow: var(--glass-shadow);
  }
</style>
