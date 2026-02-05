<script lang="ts">
  import { type Snippet } from 'svelte';
  import { Shield, Paperclip, Minimize2, Square, X, Link2 } from 'lucide-svelte';

  interface Props {
    title: string;
    id?: string;
    linkGroupId?: string;
    children?: Snippet;
    actions?: Snippet;
    onClose?: () => void;
    onMinimize?: () => void;
    isLinked?: boolean;
  }

  let { 
    title, 
    id, 
    linkGroupId = 'A', 
    children, 
    actions, 
    onClose, 
    onMinimize,
    isLinked = $bindable(true)
  }: Props = $props();

  const linkColors: Record<string, string> = {
    'A': '#ffd700',
    'B': '#00ff9d',
    'C': '#00d2ff',
    'D': '#ff4d4d'
  };

  let linkColor = $derived(linkColors[linkGroupId] || linkColors['A']);
</script>

<div class="window-frame" {id}>
  <div class="window-header">
    <div class="header-left">
      <button 
        class="link-handle" 
        style="background-color: {linkColor}" 
        class:unlinked={!isLinked}
        onclick={() => isLinked = !isLinked}
        title={isLinked ? 'Unlink Panel' : 'Link Panel'}
      >
        <Link2 size={12} strokeWidth={3} />
        <span class="link-id">{linkGroupId}</span>
      </button>
      <span class="window-title">{title}</span>
    </div>
    
    <div class="header-center">
      {@render actions?.()}
    </div>

    <div class="header-right">
      <button class="window-btn" onclick={onMinimize}>
        <Minimize2 size={14} />
      </button>
      <button class="window-btn">
        <Square size={12} />
      </button>
      <button class="window-btn close-btn" onclick={onClose}>
        <X size={14} />
      </button>
    </div>
  </div>

  <div class="window-content">
    {@render children?.()}
  </div>
</div>

<style>
  .window-frame {
    display: flex;
    flex-direction: column;
    background: var(--bg-surface);
    border: 1px solid var(--border-main);
    border-radius: var(--radius-sm);
    box-shadow: var(--glass-shadow);
    overflow: hidden;
    height: 100%;
    width: 100%;
    position: relative;
  }

  .window-header {
    height: var(--header-height);
    background: var(--bg-header);
    border-bottom: 1px solid var(--border-main);
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 var(--space-xs);
    user-select: none;
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
  }

  .link-handle {
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 0 4px;
    border-radius: 2px;
    color: #111;
    font-weight: 700;
    font-size: 10px;
    cursor: pointer;
    transition: opacity 0.2s;
    border: none;
  }
  
  .link-handle:hover {
    opacity: 0.8;
  }

  .link-handle.unlinked {
    opacity: 0.3;
    filter: grayscale(100%);
  }

  .window-title {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: var(--text-muted);
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: 2px;
  }

  .window-btn {
    background: transparent;
    border: none;
    color: var(--text-muted);
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    border-radius: var(--radius-xs);
  }

  .window-btn:hover {
    background: rgba(255, 255, 255, 0.05);
    color: var(--text-main);
  }

  .close-btn:hover {
    background: var(--danger);
    color: white;
  }

  .window-content {
    flex: 1;
    overflow: auto;
    position: relative;
  }

  .header-center {
    flex: 1;
    display: flex;
    justify-content: center;
  }
</style>
