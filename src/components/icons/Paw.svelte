<script lang="ts">
  let { size = 20 }: { size?: number } = $props()
</script>

<svg width={size} height={size} viewBox="0 0 28 28" fill="currentColor" aria-hidden="true">
  <ellipse cx="14" cy="18" rx="7" ry="6" />
  <circle cx="6.5" cy="12" r="3" />
  <circle cx="12" cy="7.5" r="3" />
  <circle cx="18.2" cy="8.5" r="3" />
  <circle cx="22" cy="14" r="3" />
</svg>
