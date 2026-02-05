<script lang="ts">
  import { venueStore, type Venue } from '$lib/application/stores/venueStore.svelte';
  import { ChevronDown } from 'lucide-svelte';
  
  let isOpen = $state(false);
  const venues: Venue[] = ['All', 'Thalex', 'Bybit', 'Binance', 'Hyperliquid'];
  
  function select(venue: Venue) {
    venueStore.setVenue(venue);
    isOpen = false;
  }

  function handleOutsideClick(e: MouseEvent) {
      if (isOpen && !(e.target as Element).closest('.venue-selector')) {
          isOpen = false;
      }
  }
</script>

<svelte:window onclick={handleOutsideClick} />

<div class="venue-selector">
    <button class="selector-btn" onclick={() => isOpen = !isOpen}>
        <span class="label">EXCHANGE</span>
        <span class="value">{venueStore.selected}</span>
        <span class="icon-wrapper" class:open={isOpen}>
            <ChevronDown size={12} />
        </span>
    </button>
    
    {#if isOpen}
        <div class="menu">
            {#each venues as venue}
                <button 
                    class="menu-item {venueStore.selected === venue ? 'active' : ''}"
                    onclick={() => select(venue)}
                >
                    {venue}
                </button>
            {/each}
        </div>
    {/if}
</div>

<style>
    .venue-selector {
        position: relative;
        font-family: var(--font-mono);
    }

    .selector-btn {
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid var(--border-main);
        color: var(--text-main);
        height: 24px;
        padding: 0 8px;
        border-radius: var(--radius-sm);
        display: flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
        font-size: 11px;
        transition: all 0.2s;
    }

    .selector-btn:hover {
        border-color: var(--border-light);
        background: rgba(255, 255, 255, 0.05);
    }

    .label {
        color: var(--text-muted);
        font-size: 9px;
        font-weight: 700;
        letter-spacing: 0.5px;
    }

    .value {
        color: var(--primary);
        font-weight: 700;
    }

    .icon-wrapper {
        color: var(--text-muted);
        transition: transform 0.2s;
        display: flex;
        align-items: center;
    }

    .icon-wrapper.open {
        transform: rotate(180deg);
    }

    .menu {
        position: absolute;
        top: calc(100% + 4px);
        right: 0; 
        width: 120px;
        background: var(--bg-surface);
        border: 1px solid var(--border-main);
        border-radius: var(--radius-sm);
        box-shadow: var(--glass-shadow);
        z-index: 100;
        display: flex;
        flex-direction: column;
        padding: 4px;
    }

    .menu-item {
        background: transparent;
        border: none;
        color: var(--text-muted);
        padding: 6px 8px;
        text-align: left;
        font-size: 11px;
        cursor: pointer;
        border-radius: var(--radius-xs);
        transition: all 0.15s;
        font-family: var(--font-mono);
    }

    .menu-item:hover {
        background: rgba(255, 255, 255, 0.05);
        color: var(--text-main);
    }

    .menu-item.active {
        color: var(--primary);
        background: rgba(0, 255, 157, 0.1);
    }
</style>
