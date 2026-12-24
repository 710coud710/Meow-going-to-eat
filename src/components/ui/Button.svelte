<script lang="ts">
  import type { Snippet } from 'svelte'

  let {
    variant = 'primary',
    onclick,
    children,
  }: { variant?: 'primary' | 'secondary'; onclick: () => void; children: Snippet } = $props()
</script>

<button class={variant} {onclick}>{@render children()}</button>

<style>
  button {
    flex: 1;
    height: 40px;
    padding: 0 16px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border: 1px solid transparent;
    border-radius: 12px;
    font: inherit;
    font-size: 14px;
    font-weight: 700;
    white-space: nowrap;
    cursor: pointer;
    transition: transform 0.2s ease;
  }
  button:active {
    transform: scale(0.96);
  }
  .primary {
    background: var(--btn-primary);
    color: #ffffff;
  }
  .primary:hover {
    background: var(--btn-primary-hover);
  }
  .secondary {
    background: color-mix(in srgb, var(--shell) 80%, white 10%);
    border-color: var(--card-border);
    color: var(--ink);
  }
  .secondary:hover {
    border-color: var(--ink);
  }
</style>
