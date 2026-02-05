<script lang="ts">
  import { onMount } from 'svelte';
  import { ThalexMarketRepository } from '$lib/infrastructure/api/ThalexMarketRepository';
  import type { StrategyConfig } from '$lib/core/domain/models';
  import StrategyConfigCard from './StrategyConfigCard.svelte';

  const marketRepo = new ThalexMarketRepository();
  let configs = $state<StrategyConfig[]>([]);
  let loading = $state(true);

  async function loadConfigs() {
      try {
          // In a real scenario, this would potentially be filtered by selected venue if desired,
          // but "Per-Venue Strategy Display" usually implies showing all.
          const data = await marketRepo.getStrategyConfig();
          configs = data;
      } catch (e) {
          console.error("Failed to load strategy configs", e);
      } finally {
          loading = false;
      }
  }

  onMount(() => {
    loadConfigs();
    const interval = setInterval(loadConfigs, 10000); // Refresh every 10s
    return () => clearInterval(interval);
  });
</script>

<div class="strategy-list">
    {#if loading && configs.length === 0}
        <div class="loading">Loading configs...</div>
    {:else}
        {#each configs as config}
            <StrategyConfigCard {config} />
        {/each}
    {/if}
</div>

<style>
    .strategy-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
        height: 100%;
        overflow-y: auto;
    }
    .loading {
        font-size: 10px;
        color: var(--text-muted);
        text-align: center;
        padding: 8px;
    }
</style>
