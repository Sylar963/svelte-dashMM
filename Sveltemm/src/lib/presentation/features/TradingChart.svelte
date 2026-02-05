<script lang="ts">
    import { onMount, onDestroy } from 'svelte';
    import { createChart, ColorType, CrosshairMode, CandlestickSeries, HistogramSeries } from 'lightweight-charts';
    import type { IChartApi } from 'lightweight-charts';
    import type { ChartMode } from '$lib/core/domain/models';
    import { ChartController } from './ChartController.svelte';
    import { CHART_COLORS } from './ChartModels';

    interface Props {
        symbol?: string;
        venue?: string;
    }

    let { symbol = 'BTC-PERPETUAL', venue = 'All' }: Props = $props();

    let chartContainer: HTMLDivElement;
    
    // Instantiate Controller
    // Note: We use $state so reactivity works if we bind to it properties, 
    // but the controller itself uses internal runes.
    const controller = new ChartController(symbol, venue);

    function initChart(width: number, height: number) {
        if (!chartContainer || controller['chart']) return;

        const chart = createChart(chartContainer, {
            width,
            height,
            layout: {
                background: { type: ColorType.Solid, color: CHART_COLORS.background },
                textColor: CHART_COLORS.textColor,
                fontFamily: "'Ubuntu Mono', monospace",
                fontSize: 11,
            },
            grid: {
                vertLines: { color: CHART_COLORS.gridColor },
                horzLines: { color: CHART_COLORS.gridColor },
            },
            crosshair: {
                mode: CrosshairMode.Normal,
                vertLine: {
                    color: 'rgba(0, 255, 157, 0.4)',
                    width: 1,
                    style: 2,
                    labelBackgroundColor: '#141417',
                },
                horzLine: {
                    color: 'rgba(0, 255, 157, 0.4)',
                    width: 1,
                    style: 2,
                    labelBackgroundColor: '#141417',
                },
            },
            rightPriceScale: {
                borderColor: '#2a2a2e',
                scaleMargins: {
                    top: 0.1,
                    bottom: 0.2,
                },
            },
            timeScale: {
                borderColor: '#2a2a2e',
                timeVisible: true,
                secondsVisible: false,
            }
        });

        const candleSeries = chart.addSeries(CandlestickSeries, {
            upColor: CHART_COLORS.upColor,
            downColor: CHART_COLORS.downColor,
            borderUpColor: CHART_COLORS.borderUpColor,
            borderDownColor: CHART_COLORS.borderDownColor,
            wickUpColor: CHART_COLORS.wickUpColor,
            wickDownColor: CHART_COLORS.wickDownColor,
        });

        const volumeSeries = chart.addSeries(HistogramSeries, {
            color: 'rgba(0, 210, 255, 0.3)',
            priceFormat: { type: 'volume' },
            priceScaleId: '',
        });

        volumeSeries.priceScale().applyOptions({
            scaleMargins: {
                top: 0.85,
                bottom: 0,
            },
        });
        
        controller.init(chart, candleSeries, volumeSeries);
    }

    onMount(() => {
        let lastWidth = 0;
        let lastHeight = 0;
        
        const resizeObserver = new ResizeObserver(entries => {
            if (entries.length === 0) return;
            const { width, height } = entries[0].contentRect;
            
            if (width > 0 && height > 0) {
                if (!controller['chart']) {
                    lastWidth = width;
                    lastHeight = height;
                    initChart(width, height);
                } else if (Math.abs(width - lastWidth) > 1 || Math.abs(height - lastHeight) > 1) {
                    lastWidth = width;
                    lastHeight = height;
                    requestAnimationFrame(() => {
                        controller['chart']?.applyOptions({ width, height });
                    });
                }
            }
        });

        if (chartContainer) {
            resizeObserver.observe(chartContainer);
        }
        
        return () => {
            resizeObserver.disconnect();
            controller.dispose();
        };
    });

    onDestroy(() => {
        controller.dispose();
        if (controller['chart']) {
            controller['chart'].remove();
        }
    });

    $effect(() => {
        controller.updateConfig({ symbol, venue });
    });
</script>

<div class="chart-container">
    <div class="chart-header">
        <div class="symbol-info">
            <span class="symbol-name">{controller.symbol}</span>
            <span class="last-price" class:positive={controller.priceChange >= 0} class:negative={controller.priceChange < 0}>
                {controller.lastPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span class="price-change" class:positive={controller.priceChange >= 0} class:negative={controller.priceChange < 0}>
                {controller.priceChange >= 0 ? '+' : ''}{controller.priceChange.toFixed(2)}%
            </span>
            {#if controller.mode === 'time'}
                <span class="timer-badge">⏱ {controller.timeRemaining}</span>
            {/if}
            {#if controller.orbLevels?.session_active}
                <span class="session-badge">OR ACTIVE</span>
            {/if}
            {#if controller.orbLevels?.up_signal}
                <span class="signal-badge bullish">▲ BREAKOUT</span>
            {/if}
            {#if controller.orbLevels?.down_signal}
                <span class="signal-badge bearish">▼ BREAKOUT</span>
            {/if}
        </div>
        
        <div class="chart-controls">
            <button 
                class="orb-toggle" 
                class:active={controller.showORB}
                onclick={() => controller.toggleORB()}
                title="Toggle Opening Range Overlay"
            >ORB</button>

            <div class="mode-selector">
                <button 
                    class:active={controller.mode === 'time'} 
                    onclick={() => controller.updateConfig({ mode: 'time' })}
                >TIME</button>
                <button 
                    class:active={controller.mode === 'volume'} 
                    onclick={() => controller.updateConfig({ mode: 'volume' })}
                >VOL</button>
                <button 
                    class:active={controller.mode === 'tick'} 
                    onclick={() => controller.updateConfig({ mode: 'tick' })}
                >TICK</button>
            </div>

            {#if controller.mode === 'time'}
                <select 
                    value={controller.resolution} 
                    onchange={(e) => controller.updateConfig({ resolution: e.currentTarget.value })}
                >
                    <option value="1m">1M</option>
                    <option value="5m">5M</option>
                    <option value="1h">1H</option>
                    <option value="1d">1D</option>
                </select>
            {:else if controller.mode === 'volume'}
                <div class="threshold-input">
                    <input 
                        type="number" 
                        value={controller.volumeThreshold} 
                        step="0.01" 
                        min="0.01"
                        onchange={(e) => controller.updateConfig({ volumeThreshold: parseFloat(e.currentTarget.value) })}
                    />
                    <span class="unit">BTC</span>
                </div>
            {:else if controller.mode === 'tick'}
                <div class="threshold-input">
                    <input 
                        type="number" 
                        value={controller.tickCount} 
                        step="100" 
                        min="100"
                        onchange={(e) => controller.updateConfig({ tickCount: parseInt(e.currentTarget.value) })}
                    />
                    <span class="unit">trades</span>
                </div>
            {/if}
        </div>
    </div>

    {#if controller.orbLevels && controller.showORB && controller.orbLevels.orm}
        <div class="orb-legend">
            <div class="legend-item">
                <span class="legend-color" style="background: {CHART_COLORS.orbHigh}"></span>
                ORH: {controller.orbLevels.orh?.toLocaleString() ?? '—'}
            </div>
            <div class="legend-item">
                <span class="legend-color" style="background: {CHART_COLORS.orbMid}"></span>
                ORM: {controller.orbLevels.orm?.toLocaleString() ?? '—'}
            </div>
            <div class="legend-item">
                <span class="legend-color" style="background: {CHART_COLORS.orbLow}"></span>
                ORL: {controller.orbLevels.orl?.toLocaleString() ?? '—'}
            </div>
            {#if controller.orbLevels.up_targets.length > 0}
                <div class="legend-item">
                    <span class="legend-color" style="background: {CHART_COLORS.targetUp}"></span>
                    Targets: {controller.orbLevels.up_targets.map(t => t.label).join(', ')}
                </div>
            {/if}
        </div>
    {/if}

    <div class="chart-wrapper" bind:this={chartContainer}>
        {#if controller.isLoading}
            <div class="loading-overlay">
                <div class="loading-spinner"></div>
            </div>
        {/if}
    </div>
</div>

<style>
    .chart-container {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        background: var(--bg-deep);
        border-radius: var(--radius-md);
        overflow: hidden;
    }

    .chart-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: var(--space-xs) var(--space-sm);
        background: var(--bg-surface);
        border-bottom: 1px solid var(--border-main);
        min-height: 32px;
        flex-wrap: wrap;
        gap: var(--space-xs);
    }

    .symbol-info {
        display: flex;
        align-items: center;
        gap: var(--space-sm);
        flex-wrap: wrap;
    }

    .symbol-name {
        font-weight: bold;
        color: var(--term-gold);
        font-size: 12px;
    }

    .last-price {
        font-size: 14px;
        font-weight: bold;
    }

    .price-change {
        font-size: 11px;
        padding: 2px 6px;
        border-radius: var(--radius-xs);
    }

    .positive {
        color: var(--primary);
    }

    .negative {
        color: var(--danger);
    }

    .price-change.positive {
        background: var(--primary-dim);
    }

    .price-change.negative {
        background: var(--danger-dim);
    }

    .timer-badge {
        font-size: 11px;
        font-family: var(--font-mono);
        color: var(--text-muted);
        background: rgba(255, 255, 255, 0.05);
        padding: 2px 6px;
        border-radius: var(--radius-xs);
        border: 1px solid var(--border-main);
    }

    .session-badge {
        font-size: 9px;
        font-weight: bold;
        padding: 2px 6px;
        border-radius: var(--radius-xs);
        background: rgba(59, 130, 246, 0.3);
        color: #60a5fa;
        animation: pulse 2s infinite;
    }

    .signal-badge {
        font-size: 9px;
        font-weight: bold;
        padding: 2px 6px;
        border-radius: var(--radius-xs);
    }

    .signal-badge.bullish {
        background: rgba(0, 255, 157, 0.3);
        color: var(--primary);
    }

    .signal-badge.bearish {
        background: rgba(255, 77, 77, 0.3);
        color: var(--danger);
    }

    @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.6; }
    }

    .chart-controls {
        display: flex;
        align-items: center;
        gap: var(--space-sm);
    }

    .orb-toggle {
        padding: 4px 8px;
        background: transparent;
        border: 1px solid var(--border-main);
        color: var(--text-muted);
        font-size: 10px;
        font-family: var(--font-mono);
        cursor: pointer;
        border-radius: var(--radius-sm);
        transition: all 0.15s ease;
    }

    .orb-toggle:hover {
        border-color: var(--primary);
        color: var(--primary);
    }

    .orb-toggle.active {
        background: rgba(59, 130, 246, 0.2);
        border-color: #3b82f6;
        color: #60a5fa;
    }

    .mode-selector {
        display: flex;
        background: var(--bg-deep);
        border-radius: var(--radius-sm);
        overflow: hidden;
    }

    .mode-selector button {
        padding: 4px 10px;
        background: transparent;
        border: none;
        color: var(--text-muted);
        font-size: 10px;
        font-family: var(--font-mono);
        cursor: pointer;
        transition: all 0.15s ease;
    }

    .mode-selector button:hover {
        color: var(--text-main);
    }

    .mode-selector button.active {
        background: var(--primary);
        color: var(--bg-deep);
        font-weight: bold;
    }

    select {
        background: var(--bg-deep);
        border: 1px solid var(--border-main);
        color: var(--text-main);
        padding: 4px 8px;
        border-radius: var(--radius-sm);
        font-size: 10px;
        font-family: var(--font-mono);
        cursor: pointer;
    }

    .threshold-input {
        display: flex;
        align-items: center;
        gap: 4px;
        background: var(--bg-deep);
        border: 1px solid var(--border-main);
        border-radius: var(--radius-sm);
        padding: 2px 6px;
    }

    .threshold-input input {
        width: 60px;
        background: transparent;
        border: none;
        color: var(--text-main);
        font-size: 11px;
        font-family: var(--font-mono);
        outline: none;
    }

    .threshold-input .unit {
        color: var(--text-muted);
        font-size: 10px;
    }

    .orb-legend {
        display: flex;
        gap: var(--space-md);
        padding: var(--space-xs) var(--space-sm);
        background: rgba(0, 0, 0, 0.3);
        border-bottom: 1px solid var(--border-main);
        font-size: 10px;
        color: var(--text-muted);
        flex-wrap: wrap;
    }

    .legend-item {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .legend-color {
        width: 10px;
        height: 3px;
        border-radius: 1px;
    }

    .chart-wrapper {
        flex: 1;
        position: relative;
        min-height: 0;
        overflow: hidden;
    }

    .loading-overlay {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(10, 10, 11, 0.8);
        z-index: 10;
    }

    .loading-spinner {
        width: 24px;
        height: 24px;
        border: 2px solid var(--border-main);
        border-top-color: var(--primary);
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
        to { transform: rotate(360deg); }
    }
</style>
