<script lang="ts">
  import Flame from '@lucide/svelte/icons/flame'
  import Heart from '@lucide/svelte/icons/heart'
  import Pause from '@lucide/svelte/icons/pause'
  import Play from '@lucide/svelte/icons/play'
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw'
  import SlidersHorizontal from '@lucide/svelte/icons/sliders-horizontal'
  import Volume2 from '@lucide/svelte/icons/volume-2'
  import VolumeX from '@lucide/svelte/icons/volume-x'
  import type { LevelConfig } from '../../engine/types'
  import { game } from '../../state/game.svelte'
  import Fish from '../icons/Fish.svelte'
  import { HINTS } from './hints'

  let {
    level,
    isPaused,
    ontogglepause,
    onrestart,
    onexit,
  }: {
    level: LevelConfig
    isPaused: boolean
    ontogglepause: () => void
    onrestart: () => void
    onexit: () => void
  } = $props()

  const pauseLabel = $derived(isPaused ? 'Tiếp tục (ESC)' : 'Tạm dừng (ESC)')
  const soundLabel = $derived(game.soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh')
  const hintIndex = $derived(HINTS.findIndex((h) => h.id === game.hint))
  const hint = $derived(HINTS[hintIndex] ?? HINTS[0]!)
  const nextHint = $derived(HINTS[(hintIndex + 1) % HINTS.length]!)
  const hintLabel = $derived(`Gợi ý: ${hint.name}. Bấm để đổi sang: ${nextHint.name}`)
</script>

<div class="hud">
  <button class="level" onclick={onexit} title="Đổi màn" aria-label="Đổi màn">
    <span class="badge">{level.difficultyBadge}</span>
    <span class="name">{level.name}</span>
    <SlidersHorizontal size={13} />
  </button>

  <div class="group">
    <div class="score" title="Điểm số">
      <span class="fish"><Fish dark={game.isNight} /></span>
      <strong>{game.score}</strong>
    </div>
    <div class="lives" role="img" aria-label={`Còn ${game.lives} tim`}>
      {#each [1, 2, 3] as i (i)}
        <span class={{ lost: i > game.lives }}><Heart size={18} /></span>
      {/each}
    </div>
  </div>

  <div class="group">
    {#if game.combo >= 2}
      <div class="combo"><Flame size={13} fill="currentColor" />x{game.combo}!</div>
    {/if}
    <div class="speed">{game.wpm ?? '–'} WPM · {game.accuracy}%</div>
    <button onclick={() => game.toggleSound()} title={soundLabel} aria-label={soundLabel}>
      {#if game.soundEnabled}<Volume2 size={15} />{:else}<VolumeX size={15} />{/if}
    </button>
    <button onclick={ontogglepause} title={pauseLabel} aria-label={pauseLabel}>
      {#if isPaused}<Play size={15} />{:else}<Pause size={15} />{/if}
    </button>
    <button
      class={{ active: game.hint !== 'none' }}
      onclick={() => game.setHint(nextHint.id)}
      title={hintLabel}
      aria-label={hintLabel}
    >
      <hint.Icon size={15} /><span class="text">{hint.name}</span>
    </button>
    <button onclick={onrestart} title="Chơi lại" aria-label="Chơi lại">
      <RotateCcw size={14} /><span class="text">Chơi lại</span>
    </button>
  </div>
</div>

<style>
  /* Nền đặc thay cho backdrop-filter: canvas phía sau đổi liên tục nên làm mờ rất tốn. */
  .hud {
    position: absolute;
    inset: 10px 10px auto;
    z-index: 10;
    padding: 6px 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    border: 1px solid var(--card-border);
    border-radius: 18px;
    background: color-mix(in srgb, var(--shell) 94%, transparent);
    box-shadow: 0 4px 18px rgba(0, 0, 0, 0.08);
    color: var(--ink);
  }
  .group {
    display: flex;
    align-items: center;
    gap: 7px;
  }
  button {
    height: 32px;
    min-width: 32px;
    padding: 0 8px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    border: 1px solid var(--card-border);
    border-radius: 10px;
    background: color-mix(in srgb, var(--shell) 88%, white 12%);
    color: var(--ink);
    font: inherit;
    font-size: 11px;
    font-weight: 700;
    white-space: nowrap;
    cursor: pointer;
  }
  button:hover,
  button.active {
    border-color: var(--btn-primary);
    color: var(--btn-primary);
  }
  .badge {
    color: var(--btn-primary);
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }
  .name {
    font-size: 13px;
  }
  .score {
    height: 34px;
    padding: 0 12px 0 6px;
    display: flex;
    align-items: center;
    gap: 5px;
    border: 1px solid var(--card-border);
    border-radius: 17px;
    background: color-mix(in srgb, var(--shell) 92%, white 8%);
    font-size: 15px;
  }
  .fish {
    width: 26px;
    height: 20px;
  }
  .lives {
    display: flex;
    gap: 4px;
    color: #f43f5e;
  }
  .lives span {
    display: flex;
    transition: all 0.25s ease;
  }
  .lives :global(svg) {
    fill: currentColor;
  }
  .lives .lost {
    color: var(--muted);
    opacity: 0.35;
    transform: scale(0.85);
  }
  .lives .lost :global(svg) {
    fill: none;
  }
  .combo {
    padding: 3px 8px;
    display: flex;
    align-items: center;
    gap: 3px;
    border-radius: 99px;
    background: #f43f5e;
    color: #ffffff;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.05em;
  }
  .speed {
    padding: 4px 9px;
    border: 1px solid var(--card-border);
    border-radius: 12px;
    color: var(--muted);
    font-size: 11px;
    font-weight: 700;
    white-space: nowrap;
  }

  /* Theo bề rộng của khung game, không phải của cửa sổ. */
  @container (max-width: 900px) {
    .text,
    .name {
      display: none;
    }
  }
  @container (max-width: 640px) {
    .badge,
    .speed {
      display: none;
    }
  }
  @container (max-width: 480px) {
    .hud {
      inset: 5px 5px auto;
      padding: 4px 6px;
      gap: 4px;
      border-radius: 14px;
    }
    .group {
      gap: 4px;
    }
    .score {
      height: 28px;
      padding: 0 8px 0 4px;
      font-size: 13px;
    }
    .fish {
      width: 20px;
      height: 16px;
    }
    .lives {
      gap: 1px;
    }
    .lives span {
      width: 15px;
    }
    .combo {
      position: absolute;
      top: calc(100% + 4px);
      right: 6px;
    }
  }
</style>
