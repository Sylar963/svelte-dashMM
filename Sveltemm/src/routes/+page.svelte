<script lang="ts">
  import WindowFrame from '$lib/presentation/components/WindowFrame.svelte';
  import TradingChart from '$lib/presentation/features/TradingChart.svelte';
  import BotControlPanel from '$lib/presentation/features/BotControlPanel.svelte';
  import PositionsDock from '$lib/presentation/features/PositionsDock.svelte';
  import { createMarketStore } from '$lib/application/stores/market.svelte';
  import { createPortfolioStore } from '$lib/application/stores/portfolio.svelte';
  import { onMount, tick } from 'svelte';
  import { Monitor, Activity, Settings, LayoutGrid } from 'lucide-svelte';
  import VenueSelector from '$lib/presentation/features/VenueSelector.svelte';
  import PortfolioSummaryGrid from '$lib/presentation/features/PortfolioSummaryGrid.svelte';
  import { venueStore } from '$lib/application/stores/venueStore.svelte';
  import { linkedSymbolStore } from '$lib/application/stores/linkedSymbolStore.svelte';
  import SimulationLauncher from '$lib/presentation/features/simulation/SimulationLauncher.svelte';
  import AlphaDashboard from '$lib/presentation/features/simulation/AlphaDashboard.svelte';
  import EquityChart from '$lib/presentation/features/simulation/EquityChart.svelte';
  import { ThalexSimulationRepository } from '$lib/infrastructure/api/ThalexSimulationRepository';
  import type { SimRunSummary, SimEdgeMetric, SimDecayMetric, SimEquityPoint } from '$lib/core/domain/models';

  const marketStore = createMarketStore();
  const portfolioStore = createPortfolioStore();
  const simRepo = new ThalexSimulationRepository();

  let simRun = $state<SimRunSummary | null>(null);
  let simEdge = $state<SimEdgeMetric[]>([]);
  let simDecay = $state<SimDecayMetric[]>([]);
  let simEquity = $state<SimEquityPoint[]>([]);

  async function handleSimStart(runId: string) {
      // Clear previous results
      simRun = null;
      simEdge = [];
      simDecay = [];
      simEquity = [];
      
      // Start polling for results
      await pollSimulation(runId);
  }

  async function pollSimulation(runId: string) {
      let attempts = 0;
      const maxAttempts = 10;
      
      while (attempts < maxAttempts) {
          try {
              const runs = await simRepo.getRuns();
              const run = runs.find(r => r.run_id === runId);
              
              if (run && run.status === 'completed') {
                  simRun = run;
                  
                  // Fetch all details
                  const stats = await simRepo.getStats(runId);
                  simEdge = stats.edge;
                  simDecay = stats.decay;
                  simEquity = await simRepo.getEquity(runId);
                  return;
              }
          } catch (e) {
              console.error('Polling error:', e);
          }
          
          attempts++;
          await new Promise(r => setTimeout(r, 1000));
      }
      
      throw new Error('Simulation timed out or failed to complete');
  }

  let linkGroups = $state<Record<string, string>>({
    'A': 'BTC-PERPETUAL',
    'B': 'ETH-PERPETUAL'
  });

  let isLinkedMap = $state<Record<string, boolean>>({
      'A': true,
      'B': true
  });

  let viewState = $state<'WORKSPACE' | 'BACKTEST' | 'ANALYTICS'>('WORKSPACE');

  onMount(() => {
    // Initial Load
    marketStore.loadInstruments();
    // Portfolio load handled by effect below
    
    // Load History for all groups
    Object.values(linkGroups).forEach(symbol => {
         marketStore.loadHistory(symbol, Date.now()/1000 - 3600*24, Date.now()/1000);
         marketStore.loadTicker(symbol);
    });
    
    portfolioStore.loadExecutions(Date.now()/1000 - 3600*24, Date.now()/1000, linkGroups['A']);

    // Polling Loop (Heartbeat)
    const interval = setInterval(() => {
      // Poll tickers for all active views
      Object.values(linkGroups).forEach(symbol => {
          marketStore.loadTicker(symbol);
      });
      
      // Poll portfolio state
      const venue = venueStore.selected === 'All' ? undefined : venueStore.selected;
      portfolioStore.loadSummary(undefined, venue);
      portfolioStore.loadPositions(undefined, venue);
      
      // Optional: Poll executions less frequently if needed, or included here
    }, 5000);
    
    return () => clearInterval(interval);
  });



  // Core logic to switch symbol and reload data
  function changeSymbol(symbol: string, groupId: string) {
      if (linkGroups[groupId] !== symbol) {
        linkGroups[groupId] = symbol;
        marketStore.loadHistory(symbol, Date.now()/1000 - 3600*24, Date.now()/1000);
        portfolioStore.loadExecutions(Date.now()/1000 - 3600*24, Date.now()/1000, symbol);
        marketStore.loadTicker(symbol);
    }
  }

  // User initiated selection
  function handleSymbolSelect(symbol: string, groupId: string) {
      changeSymbol(symbol, groupId);
      if (isLinkedMap[groupId]) {
          linkedSymbolStore.setSymbol(symbol);
      }
  }

  let activeSymbol = $derived(linkGroups['A']);
  let activeTicker = $derived(marketStore.ticker.find(t => t.symbol === activeSymbol));

  $effect(() => {
    const venue = venueStore.selected === 'All' ? undefined : venueStore.selected;
    // console.log('[Dashboard] Venue changed:', venue);
    portfolioStore.loadPositions(undefined, venue);
    portfolioStore.loadSummary(undefined, venue);
  });

  $effect(() => {
    // Sync from global store
    const globalSym = linkedSymbolStore.symbol;
    if (globalSym) {
        Object.keys(linkGroups).forEach(gid => {
            if (isLinkedMap[gid] && linkGroups[gid] !== globalSym) {
                changeSymbol(globalSym, gid);
            }
        });
    }
  });
</script>

<div class="dashboard-shell">
  <nav class="top-nav">
    <div class="nav-left">
      <div class="logo">
        <Activity class="icon-primary" size={18} />
        <span class="logo-text">THALEX MODULAR <span class="version">v1.2.0</span></span>
      </div>
      <div class="nav-divider"></div>
      <div class="nav-links">
        <button 
          class="nav-item {viewState === 'WORKSPACE' ? 'active' : ''}"
          onclick={() => viewState = 'WORKSPACE'}
        >
          WORKSPACE 1
        </button>
        <button 
          class="nav-item {viewState === 'BACKTEST' ? 'active' : ''}"
          onclick={() => viewState = 'BACKTEST'}
        >
          BACKTEST
        </button>
        <button 
          class="nav-item {viewState === 'ANALYTICS' ? 'active' : ''}"
          onclick={() => viewState = 'ANALYTICS'}
        >
          ANALYTICS
        </button>
      </div>
    </div>
    <div class="nav-right">
      <button class="nav-icon-btn"><LayoutGrid size={16} /></button>
      <button class="nav-icon-btn"><Settings size={16} /></button>
      <div class="connection-status">
        <div class="status-dot"></div>
        API CONNECTED
      </div>
      <div class="nav-divider"></div>
      <VenueSelector />
    </div>
  </nav>

  <main class="workspace">
    {#if viewState === 'WORKSPACE'}
      <div class="grid-container">
        
        <div class="cell chart-cell">
          <WindowFrame title="CHART" linkGroupId="A" bind:isLinked={isLinkedMap['A']}>
            <TradingChart symbol={activeSymbol} venue={venueStore.selected} />
          </WindowFrame>
        </div>

        <div class="cell control-cell">
          <WindowFrame title="BOT CONTROLS" linkGroupId="A" bind:isLinked={isLinkedMap['A']}>
            <BotControlPanel {activeSymbol} lastTicker={activeTicker} />
          </WindowFrame>
        </div>

        <div class="cell dock-cell">
          <WindowFrame title="PORTFOLIO & POSITIONS" linkGroupId="A" bind:isLinked={isLinkedMap['A']}>
            <div style="height: 100%; display: flex; flex-direction: column;">
                <PortfolioSummaryGrid summary={portfolioStore.summary} />
                <div style="flex: 1; min-height: 0;">
                    <PositionsDock 
                      positions={portfolioStore.positions} 
                      onSelect={(symbol) => handleSymbolSelect(symbol, 'A')}
                    />
                </div>
            </div>
          </WindowFrame>
        </div>

      </div>
    {:else if viewState === 'BACKTEST'}
      <div class="backtest-container">
         <div class="sim-sidebar">
             <SimulationLauncher onSimulationStart={handleSimStart} />
         </div>
         <div class="sim-main">
             {#if simRun}
                 <div class="sim-charts">
                     <WindowFrame title="EQUITY CURVE">
                         <EquityChart data={simEquity} />
                     </WindowFrame>
                 </div>
                 <div class="sim-stats">
                     <WindowFrame title="ALPHA METRICS">
                         <AlphaDashboard 
                             summary={simRun} 
                             edgeMetrics={simEdge} 
                             decayMetrics={simDecay} 
                         />
                     </WindowFrame>
                 </div>
             {:else}
                 <div class="empty-state">
                     <h2>READY FOR SIMULATION</h2>
                     <p>Select parameters on the left and start a backtest.</p>
                 </div>
             {/if}
         </div>
      </div>
    {:else if viewState === 'ANALYTICS'}
      <div class="placeholder-view">
        <div class="placeholder-content">
          <h1>PERFORMANCE ANALYTICS</h1>
          <p>Deep dive into trading metrics and PnL attribution.</p>
        </div>
      </div>
    {/if}
  </main>

  <footer class="bottom-bar">
    <div class="footer-left">
      <span class="log-entry">[SYSTEM] REPOSITORY INITIALIZED</span>
      <span class="log-entry active-instrument">{activeSymbol} | {marketStore.ticker.find(t => t.symbol === activeSymbol)?.last || '---'}</span>
    </div>
    <div class="footer-right">
      <span class="latency">LATENCY: {marketStore.loading ? '...' : '12ms'}</span>
      <div class="connection-status" style="margin-left: 10px;">
        <div class="status-dot {marketStore.error ? 'error' : ''}" style="background: {marketStore.error ? 'var(--danger)' : 'var(--primary)'}; box-shadow: 0 0 4px {marketStore.error ? 'var(--danger)' : 'var(--primary)'};"></div>
        {marketStore.error ? 'API ERROR' : 'API CONNECTED'}
      </div>
      <span class="cpu">CPU: 4%</span>
    </div>
  </footer>
</div>

<style>
  .dashboard-shell {
    height: 100vh;
    display: flex;
    flex-direction: column;
    background: var(--bg-deep);
    color: var(--text-main);
    overflow: hidden;
  }

  .top-nav {
    height: 36px;
    background: var(--bg-surface);
    border-bottom: 1px solid var(--border-main);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 var(--space-md);
  }

  .nav-left, .nav-right {
    display: flex;
    align-items: center;
    gap: var(--space-md);
  }

  .logo {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    font-weight: 700;
    letter-spacing: 1px;
    font-size: 14px;
  }

  .version {
    font-size: 10px;
    color: var(--term-dim);
    margin-left: 4px;
  }

  .nav-divider {
    width: 1px;
    height: 18px;
    background: var(--border-main);
  }

  .nav-links {
    display: flex;
    gap: var(--space-xs);
  }

  .nav-item {
    background: transparent;
    border: none;
    color: var(--text-muted);
    font-size: 11px;
    font-weight: 700;
    padding: 4px var(--space-sm);
    border-radius: var(--radius-xs);
    cursor: pointer;
  }

  .nav-item.active {
    color: var(--text-main);
    background: rgba(255, 255, 255, 0.05);
  }

  .connection-status {
    font-size: 10px;
    display: flex;
    align-items: center;
    gap: 6px;
    color: var(--primary);
    font-weight: 700;
  }

  .status-dot {
    width: 6px;
    height: 6px;
    background: var(--primary);
    border-radius: 50%;
    box-shadow: 0 0 4px var(--primary);
  }

  .workspace {
    flex: 1;
    padding: var(--space-xs);
    overflow: hidden;
  }

  .grid-container {
    display: grid;
    grid-template-columns: 1fr 340px;
    grid-template-rows: 1fr 240px;
    gap: var(--space-xs);
    height: 100%;
  }

  .chart-cell { grid-area: 1 / 1 / 2 / 2; }
  .control-cell { grid-area: 1 / 2 / 2 / 3; }
  .dock-cell { grid-area: 2 / 1 / 3 / 3; }

  .bottom-bar {
    height: 24px;
    background: var(--bg-surface);
    border-top: 1px solid var(--border-main);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 var(--space-md);
    font-size: 10px;
  }

  .log-entry {
    margin-right: var(--space-lg);
    color: var(--term-dim);
  }

  .active-instrument {
    color: var(--term-gold);
    font-weight: 700;
  }

  .latency, .cpu {
    color: var(--primary);
    margin-left: var(--space-md);
    font-weight: 700;
  }

  .nav-icon-btn {
    background: transparent;
    border: none;
    color: var(--text-muted);
    cursor: pointer;
    padding: 4px;
    display: flex;
    align-items: center;
  }

  .placeholder-view {
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px dashed var(--border-main);
    border-radius: var(--radius-sm);
    background: rgba(255, 255, 255, 0.01);
  }

  .placeholder-content {
    text-align: center;
  }

  .placeholder-content h1 {
    font-size: 24px;
    font-weight: 300;
    letter-spacing: 2px;
    color: var(--text-main);
    margin-bottom: var(--space-sm);
  }

  .placeholder-content p {
    color: var(--text-muted);
    font-size: 14px;
    margin-bottom: var(--space-lg);
  }

  .backtest-container {
      display: flex;
      height: 100%;
      gap: var(--space-xs);
  }

  .sim-sidebar {
      width: 320px;
      padding: var(--space-xs);
  }

  .sim-main {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: var(--space-xs);
      padding: var(--space-xs);
      overflow: hidden;
  }

  .sim-charts {
      flex: 1.5;
      min-height: 0;
  }

  .sim-stats {
      flex: 1;
      min-height: 0;
  }

  .empty-state {
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: var(--text-muted);
  }

  .empty-state h2 {
      font-weight: 300;
      color: var(--text-main);
      margin-bottom: 8px;
  }
</style>
