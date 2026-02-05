<script lang="ts">
    /* 
     * Premium Glass Card Template
     * This follows the project's glassmorphism and Svelte 5 Rune patterns.
     */
    
    interface Props {
        title: string;
        value: string | number;
        trend?: number;
        children?: import('svelte').Snippet;
    }

    let { title, value, trend, children }: Props = $props();

    const isPositive = $derived(trend ? trend > 0 : null);
</script>

<div class="glass-panel stat-card">
    <header>
        <span class="title">{title}</span>
        {#if trend !== undefined}
            <span class="trend" class:positive={isPositive} class:negative={!isPositive}>
                {isPositive ? '↑' : '↓'} {Math.abs(trend)}%
            </span>
        {/if}
    </header>
    
    <div class="content">
        <h2 class="value">{value}</h2>
        {#if children}
            {@render children()}
        {/if}
    </div>
</div>

<style>
    .stat-card {
        padding: var(--space-lg);
        display: flex;
        flex-direction: column;
        gap: var(--space-md);
        transition: transform 0.2s ease, border-color 0.2s ease;
        cursor: default;
    }

    .stat-card:hover {
        transform: translateY(-2px);
        border-color: var(--primary-dim);
    }

    header {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .title {
        color: var(--text-muted);
        font-size: 0.875rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
    }

    .value {
        font-size: 2rem;
        font-weight: 700;
        margin: 0;
        font-variant-numeric: tabular-nums;
    }

    .trend {
        font-size: 0.875rem;
        font-weight: 600;
    }

    .positive { color: var(--primary); }
    .negative { color: var(--danger); }
</style>
