<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { createChart, ColorType, CrosshairMode, LineSeries } from 'lightweight-charts';
  import type { IChartApi, ISeriesApi } from 'lightweight-charts';
  import type { SimEquityPoint } from '$lib/core/domain/models';

  interface Props {
      data: SimEquityPoint[];
  }
  let { data }: Props = $props();

  let chartContainer: HTMLDivElement;
  let chart: IChartApi | null = null;
  let lineSeries: ISeriesApi<'Line'> | null = null;

  function initChart(width: number, height: number) {
      if (!chartContainer || chart) return;

      chart = createChart(chartContainer, {
          width,
          height,
          layout: {
              background: { type: ColorType.Solid, color: '#0a0a0b' },
              textColor: '#707075',
              fontFamily: "'Ubuntu Mono', monospace",
              fontSize: 11,
          },
          grid: {
              vertLines: { color: 'rgba(255, 255, 255, 0.03)' },
              horzLines: { color: 'rgba(255, 255, 255, 0.03)' },
          },
          rightPriceScale: {
              borderColor: '#2a2a2e',
          },
          timeScale: {
              borderColor: '#2a2a2e',
              timeVisible: true,
          }
      });

      lineSeries = chart.addSeries(LineSeries, {
          color: '#00ff9d',
          lineWidth: 2,
      });

      updateData();
  }

  function updateData() {
      if (lineSeries && data.length > 0) {
          const chartData = data.map(d => ({
              time: d.timestamp as any,
              value: d.equity
          })).sort((a, b) => a.time - b.time);
          
          lineSeries.setData(chartData);
          chart?.timeScale().fitContent();
      }
  }

  onMount(() => {
      let lastWidth = 0;
      let lastHeight = 0;

      const resizeObserver = new ResizeObserver(entries => {
          if (entries.length === 0) return;
          const { width, height } = entries[0].contentRect;
          if (width > 0 && height > 0) {
              if (!chart) {
                  lastWidth = width;
                  lastHeight = height;
                  initChart(width, height);
              } else if (Math.abs(width - lastWidth) > 1 || Math.abs(height - lastHeight) > 1) {
                  lastWidth = width;
                  lastHeight = height;
                  requestAnimationFrame(() => {
                      chart?.applyOptions({ width, height });
                  });
              }
          }
      });

      if (chartContainer) resizeObserver.observe(chartContainer);

      return () => {
          resizeObserver.disconnect();
          chart?.remove();
      };
  });

  $effect(() => {
      if (data) updateData();
  });
</script>

<div class="chart-wrapper" bind:this={chartContainer}></div>

<style>
  .chart-wrapper {
      width: 100%;
      height: 100%;
      min-height: 200px;
  }
</style>
