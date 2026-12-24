<script lang="ts">
  import { HINTS } from '../components/game/hints'
  import Cat from '../components/icons/Cat.svelte'
  import Fish from '../components/icons/Fish.svelte'
  import Moon from '../components/icons/Moon.svelte'
  import Sun from '../components/icons/Sun.svelte'
  import { LEVELS } from '../engine/levels'
  import type { Skin } from '../engine/types'
  import { navigate } from '../router.svelte'
  import { game } from '../state/game.svelte'

  const CATS: { skin: Skin; name: string }[] = [
    { skin: 'black', name: 'Mểu Mểu' },
    { skin: 'white', name: 'Mi Mi' },
    { skin: 'orange', name: 'Shiba' },
  ]

  function play(levelId: number) {
    navigate(`/play/${levelId}`)
  }

  function onkeydown(e: KeyboardEvent) {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return
    const level = LEVELS.find((l) => String(l.id) === e.key)
    if (level) play(level.id)
  }
</script>

<svelte:window {onkeydown} />

<section class="hero">
  <div class="copy">
    <span class="eyebrow">CUỘC PHIÊU LƯU CỦA MIU & MỂU</span>
    <h1>Chạy thật xa.<br />Ăn thật no.</h1>
    <p>Nhảy qua chướng ngại và gom thật nhiều đồ ăn cho Miu.</p>
  </div>

  <div class="scene" aria-hidden="true">
    <div class="sky-light">
      {#if game.isNight}<Moon />{:else}<Sun />{/if}
    </div>
    <div class="cloud"><i></i><i></i><i></i></div>
    <div class="scene-cat"><Cat skin={game.skin} animated /></div>
    <div class="scene-fish"><Fish dark={game.isNight} /></div>
    <div class="scene-ground"></div>
  </div>
</section>

<section class="setup">
  <div class="heading">
    <span class="step">01</span>
    <h2>CHỌN MÀN</h2>
    <small>Nhấn phím số để chơi ngay</small>
  </div>

  <div class="levels">
    {#each LEVELS as level, index (level.id)}
      <button
        class={['level', { selected: game.levelId === level.id }]}
        aria-pressed={game.levelId === level.id}
        onclick={() => game.selectLevel(level.id)}
        ondblclick={() => play(level.id)}
      >
        <span class="number">{level.id}</span>
        <span class="info">
          <strong>{level.name} · {level.difficultyBadge}</strong>
          <small>{level.subtitle}</small>
        </span>
        <span class="bars" aria-hidden="true">
          {#each [0, 1, 2] as bar (bar)}<i class={{ filled: bar <= index }}></i>{/each}
        </span>
      </button>
    {/each}
  </div>

  <div class="options">
    <div>
      <div class="heading">
        <span class="step">02</span>
        <h2>CHỌN MÈO</h2>
      </div>
      <div class="tiles">
        {#each CATS as { skin, name } (skin)}
          <button
            class={['tile', { selected: game.skin === skin }]}
            aria-pressed={game.skin === skin}
            onclick={() => game.setSkin(skin)}
          >
            <span class="tile-icon"><Cat {skin} /></span>
            {name}
          </button>
        {/each}
      </div>
    </div>
    <div>
      <div class="heading">
        <span class="step">03</span>
        <h2>GỢI Ý KHI GÕ</h2>
      </div>
      <div class="tiles">
        {#each HINTS as { id, name, Icon } (id)}
          <button
            class={['tile', { selected: game.hint === id }]}
            aria-pressed={game.hint === id}
            onclick={() => game.setHint(id)}
          >
            <span class="tile-icon"><Icon size={28} strokeWidth={1.6} /></span>
            {name}
          </button>
        {/each}
      </div>
    </div>
    <button class="play" onclick={() => play(game.levelId)}>
      CHƠI NGAY <span class="arrow">→</span>
    </button>
  </div>
  {#if game.hint !== 'keyboard'}
    <p class="touch-note">
      Chơi bằng chạm? Hãy chọn gợi ý <strong>Bàn phím</strong> để có phím bấm.
    </p>
  {/if}
</section>

<p class="tip">Dùng Unikey? Hãy chuyển sang chữ <kbd>E</kbd> trước khi chơi.</p>

<style>
  .hero {
    min-height: 315px;
    display: grid;
    grid-template-columns: 0.9fr 1.1fr;
    align-items: center;
    gap: 50px;
  }
  .copy {
    padding-left: 20px;
  }
  .eyebrow {
    color: #b86f4d;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.19em;
  }
  h1 {
    margin: 12px 0 14px;
    font-size: clamp(38px, 4.5vw, 68px);
    font-weight: 800;
    line-height: 1.12;
    letter-spacing: -0.055em;
  }
  .copy p {
    max-width: 390px;
    color: var(--muted);
    font-size: 13px;
    line-height: 1.7;
  }

  .scene {
    position: relative;
    height: 280px;
    overflow: hidden;
    border: 1px solid var(--card-border);
    border-radius: 90px 24px 24px 24px;
    background: linear-gradient(155deg, var(--sky), var(--sky-bottom));
    box-shadow: 0 22px 50px rgba(82, 68, 37, 0.1);
  }
  .sky-light {
    position: absolute;
    top: 28px;
    right: 42px;
    width: 52px;
    height: 52px;
    color: #e9b843;
  }
  :global(.night) .sky-light {
    color: #e7ebe2;
  }
  .cloud {
    position: absolute;
    top: 70px;
    left: 55px;
    width: 120px;
    height: 45px;
    opacity: 0.7;
  }
  .cloud i {
    position: absolute;
    bottom: 0;
    width: 70px;
    height: 24px;
    border-radius: 40px;
    background: var(--cloud);
  }
  .cloud i:nth-child(2) {
    left: 27px;
    bottom: 8px;
    width: 52px;
    height: 38px;
  }
  .cloud i:nth-child(3) {
    left: 60px;
  }
  .scene-ground {
    position: absolute;
    inset: auto 0 0;
    height: 72px;
    border-top: 10px solid var(--grass);
    background: var(--soil);
  }
  .scene-cat {
    position: absolute;
    z-index: 2;
    left: 32%;
    bottom: 58px;
    width: 100px;
    height: 90px;
  }
  .scene-fish {
    position: absolute;
    z-index: 2;
    right: 18%;
    bottom: 93px;
    width: 66px;
    animation: bob 1.8s ease-in-out infinite;
  }
  @keyframes bob {
    0%,
    100% {
      transform: rotate(-2deg);
    }
    50% {
      transform: translateY(-7px) rotate(2deg);
    }
  }

  .setup {
    margin-top: 18px;
    padding: 24px 28px 22px;
    border: 1px solid var(--card-border);
    border-radius: 22px;
    background: color-mix(in srgb, var(--shell) 86%, white 6%);
    box-shadow: 0 18px 50px rgba(70, 62, 42, 0.08);
  }
  .heading {
    margin-bottom: 14px;
    display: flex;
    align-items: center;
    gap: 9px;
  }
  .heading small {
    margin-left: auto;
    color: var(--muted);
    font-size: 11px;
    font-weight: 600;
  }
  h2 {
    margin: 0;
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 0.12em;
  }
  .step {
    width: 28px;
    height: 20px;
    display: grid;
    place-items: center;
    border-radius: 5px;
    background: #b76d4c;
    color: #fff9e8;
    font-size: 10px;
    font-weight: 800;
  }

  button {
    border: 1px solid var(--card-border);
    color: var(--ink);
    font: inherit;
    cursor: pointer;
    transition: transform 0.2s ease;
  }
  button:hover {
    transform: translateY(-2px);
  }
  .levels {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
  }
  .level {
    min-width: 0;
    padding: 14px;
    display: grid;
    grid-template-columns: 34px 1fr auto;
    align-items: center;
    gap: 10px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--shell) 92%, white 5%);
    text-align: left;
  }
  .level.selected {
    border-color: #8b9e5e;
    background: color-mix(in srgb, var(--grass) 16%, var(--shell));
    box-shadow: inset 0 0 0 1px #8b9e5e;
  }
  .number {
    width: 32px;
    height: 32px;
    display: grid;
    place-items: center;
    border-radius: 8px;
    background: #4e6658;
    box-shadow: 0 3px 0 #37473e;
    color: #fff8e5;
    font-size: 13px;
    font-weight: 800;
  }
  .info {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .info strong {
    font-size: 12px;
    letter-spacing: 0.06em;
  }
  .info small {
    overflow: hidden;
    color: var(--muted);
    font-size: 11px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .bars {
    height: 20px;
    display: flex;
    align-items: flex-end;
    gap: 2px;
  }
  .bars i {
    width: 3px;
    height: 6px;
    border-radius: 2px;
    background: var(--card-border);
  }
  .bars i:nth-child(2) {
    height: 11px;
  }
  .bars i:nth-child(3) {
    height: 16px;
  }
  .bars .filled {
    background: #b76d4c;
  }

  .options {
    margin-top: 20px;
    padding-top: 18px;
    display: grid;
    grid-template-columns: auto 1fr 170px;
    align-items: end;
    gap: 18px 48px;
    border-top: 1px solid var(--card-border);
  }
  .options .heading {
    margin-bottom: 10px;
  }
  .tiles {
    display: flex;
    gap: 10px;
  }
  .tile {
    width: 78px;
    height: 68px;
    padding: 4px 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    border-radius: 11px;
    background: color-mix(in srgb, var(--shell) 86%, white 5%);
    font-size: 11px;
    font-weight: 700;
  }
  .tile.selected {
    border-color: #b76d4c;
    box-shadow: inset 0 0 0 1px #b76d4c;
  }
  .tile-icon {
    width: 46px;
    height: 40px;
    display: grid;
    place-items: center;
  }
  .play {
    height: 48px;
    padding: 0 10px 0 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border: 0;
    border-radius: 12px;
    background: #4b6657;
    box-shadow: 0 5px 0 #344a3e;
    color: #fff8e8;
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.08em;
  }
  .arrow {
    width: 31px;
    height: 31px;
    display: grid;
    place-items: center;
    border-radius: 9px;
    background: #f5d98d;
    color: #4b6657;
    font-size: 18px;
  }

  /* Chỉ hiện trên máy dùng cảm ứng */
  .touch-note {
    display: none;
    margin: 14px 0 0;
    color: var(--muted);
    font-size: 12px;
    text-align: center;
  }
  @media (hover: none) and (pointer: coarse) {
    .touch-note {
      display: block;
    }
  }

  .tip {
    margin-top: 16px;
    color: var(--muted);
    font-size: 12px;
    font-weight: 600;
    text-align: center;
  }
  kbd {
    padding: 2px 7px;
    border: 1px solid var(--card-border);
    border-radius: 5px;
    background: color-mix(in srgb, var(--shell) 80%, white 10%);
    box-shadow: 0 2px 0 var(--card-border);
    color: var(--ink);
    font: inherit;
    font-weight: 800;
  }

  @media (max-width: 760px) {
    .hero {
      padding: 10px 0 16px;
      grid-template-columns: 1fr;
      gap: 18px;
    }
    .copy {
      padding-left: 8px;
    }
    h1 {
      font-size: 42px;
    }
    .scene {
      height: 220px;
      border-radius: 55px 18px 18px 18px;
    }
    .setup {
      padding: 18px 15px;
    }
    .levels,
    .options {
      grid-template-columns: 1fr;
    }
    .options {
      align-items: stretch;
    }
    .tiles {
      justify-content: center;
    }
  }
</style>
