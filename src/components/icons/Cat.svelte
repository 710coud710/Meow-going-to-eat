<script lang="ts">
  import type { Skin } from '../../engine/types'

  let { skin, animated = false }: { skin: Skin; animated?: boolean } = $props()

  // Màu khớp với engine/render/cat.ts.
  const COLORS = {
    orange: {
      body: '#e59a52',
      outline: '#29352f',
      stripe: '#be6e2e',
      belly: '#fdf1dc',
      ear: '#f59e8b',
      blush: 'rgba(245, 120, 100, 0.4)',
      nose: '#dd6752',
      eye: '#27332e',
      glint: '#ffffff',
      whisker: 'rgba(41, 53, 47, 0.45)',
    },
    black: {
      body: '#3a4843',
      outline: '#1b2320',
      stripe: '#28332f',
      belly: '#52635d',
      ear: '#dc8c80',
      blush: 'rgba(220, 140, 128, 0.35)',
      nose: '#dc7668',
      eye: '#ffffff',
      glint: '#cbd5e1',
      whisker: 'rgba(255, 255, 255, 0.45)',
    },
    white: {
      body: '#f5eedf',
      outline: '#29352f',
      stripe: '#ded4be',
      belly: '#ffffff',
      ear: '#f4a696',
      blush: 'rgba(244, 166, 150, 0.45)',
      nose: '#df7264',
      eye: '#27332e',
      glint: '#ffffff',
      whisker: 'rgba(41, 53, 47, 0.45)',
    },
  }
  const c = $derived(COLORS[skin])
</script>

<svg class={{ animated }} viewBox="0 0 64 54" aria-hidden="true">
  <path
    class="tail"
    d="M9 31 C-4 22, -6 12, -2 8"
    fill="none"
    stroke={c.stripe}
    stroke-linecap="round"
    stroke-width="5.5"
  />
  <g fill={c.body} stroke={c.outline} stroke-width="1.8">
    <rect x="14" y="34" width="6.5" height="12" rx="3" />
    <rect x="33" y="34" width="6.5" height="12" rx="3" />
  </g>
  <rect
    x="8"
    y="17"
    width="38"
    height="25"
    rx="12.5"
    fill={c.body}
    stroke={c.outline}
    stroke-width="2"
  />
  <g fill={c.stripe}>
    <rect x="18" y="17" width="3.5" height="8.5" rx="1.7" />
    <rect x="26" y="17" width="3.5" height="8.5" rx="1.7" />
  </g>
  <ellipse cx="24" cy="31" rx="10.5" ry="7.5" fill={c.belly} />
  <g fill={c.body} stroke={c.outline} stroke-width="2" stroke-linejoin="round">
    <path d="M27 13 Q28 5 31 2.5 Q34 3 37 10 Z" />
    <path d="M39 10 Q42 4 46 3 Q48 6 49 13 Z" />
  </g>
  <g fill={c.ear}>
    <polygon points="29,11 31,5.5 35,10" />
    <polygon points="41,10 45,6 47,11" />
  </g>
  <ellipse cx="38" cy="20" rx="16" ry="13.5" fill={c.body} stroke={c.outline} stroke-width="2" />
  <g fill={c.blush}>
    <ellipse cx="27" cy="23.5" rx="3.2" ry="2" />
    <ellipse cx="47" cy="23.5" rx="3.2" ry="2" />
  </g>
  <g fill={c.eye}>
    <circle cx="31" cy="18" r="2.6" />
    <circle cx="43" cy="18" r="2.6" />
  </g>
  <g fill={c.glint}>
    <circle cx="31.8" cy="17.2" r="1" />
    <circle cx="43.8" cy="17.2" r="1" />
  </g>
  <polygon points="35.5,21 37.5,23 39.5,21" fill={c.nose} />
  <path
    d="M34.4 23.8 A1.6 1.6 0 0 0 37.5 23.8 A1.6 1.6 0 0 0 40.6 23.8"
    fill="none"
    stroke={c.outline}
    stroke-width="1.3"
    stroke-linecap="round"
  />
  <path
    d="M25 21 17 19.5M25 23 17 24.5M48 21 56 19.5M48 23 56 24.5"
    stroke={c.whisker}
    stroke-width="1.1"
    stroke-linecap="round"
  />
</svg>

<style>
  svg {
    display: block;
    width: 100%;
    height: 100%;
    overflow: visible; /* đuôi vươn ra ngoài viewBox */
  }
  .animated .tail {
    transform-origin: 9px 31px;
    animation: tail-swing 2.2s infinite ease-in-out;
  }
  @keyframes tail-swing {
    50% {
      transform: rotate(-10deg);
    }
  }
</style>
