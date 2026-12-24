<script lang="ts">
  import Pause from '@lucide/svelte/icons/pause'
  import PlayIcon from '@lucide/svelte/icons/play'
  import SlidersHorizontal from '@lucide/svelte/icons/sliders-horizontal'
  import { onMount, untrack } from 'svelte'
  import GameOverModal from '../components/game/GameOverModal.svelte'
  import Hands from '../components/game/Hands.svelte'
  import Hud from '../components/game/Hud.svelte'
  import VirtualKeyboard from '../components/game/VirtualKeyboard.svelte'
  import Button from '../components/ui/Button.svelte'
  import { GameEngine } from '../engine/GameEngine'
  import { GameLoop } from '../engine/GameLoop'
  import { LEVELS } from '../engine/levels'
  import { Renderer } from '../engine/render/Renderer'
  import { sound } from '../engine/SoundManager'
  import { navigate } from '../router.svelte'
  import { game } from '../state/game.svelte'

  const IME_HINT_MS = 6000

  // App tạo lại component này khi đổi màn, nên levelId không thay đổi trong lúc chơi.
  let { levelId }: { levelId: number | null } = $props()
  const level = untrack(() => LEVELS.find((l) => l.id === (levelId ?? game.levelId)) ?? LEVELS[0])

  let canvas: HTMLCanvasElement
  let renderer: Renderer | undefined
  let phase = $state<'playing' | 'paused' | 'over'>('playing')
  let activeChar = $state('')
  let showImeHint = $state(false)
  let imeTimer: ReturnType<typeof setTimeout> | undefined

  const engine = new GameEngine(game, level)
  const draw = (alpha: number) => renderer?.draw(engine, alpha, game.isNight, game.skin)
  const loop = new GameLoop(() => engine.step(), draw)

  engine.onTargetChange = (char) => (activeChar = char)
  engine.onGameOver = () => {
    loop.stop()
    phase = 'over'
  }

  function start() {
    engine.start()
    phase = 'playing'
    loop.start()
  }

  function pause() {
    if (phase !== 'playing') return
    phase = 'paused'
    loop.stop()
  }

  function togglePause() {
    if (phase === 'playing') return pause()
    if (phase !== 'paused') return
    phase = 'playing'
    loop.start()
  }

  const exit = () => navigate('/')

  function press(key: string) {
    if (phase === 'playing') engine.handleKey(key)
  }

  function warnAboutIme() {
    showImeHint = true
    clearTimeout(imeTimer)
    imeTimer = setTimeout(() => (showImeHint = false), IME_HINT_MS)
  }

  function onkeydown(e: KeyboardEvent) {
    // Chữ có dấu hoặc phím đang bị bộ gõ giữ: bộ gõ tiếng Việt đang bật.
    if (e.isComposing || e.key === 'Process' || (e.key.length === 1 && e.key > '\x7f')) {
      return warnAboutIme()
    }
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return

    const onControl = e.target instanceof Element && e.target.closest('button, a') !== null
    if (e.key === 'Escape') togglePause()
    else if (e.key === 'Enter' && phase === 'over' && !onControl) start()
    else if (e.key === ' ' && !onControl) e.preventDefault()
    else press(e.key)
  }

  onMount(() => {
    renderer = new Renderer(canvas)
    const resize = () => {
      renderer?.resize(canvas.clientWidth, devicePixelRatio)
      draw(0)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    start()

    return () => {
      loop.stop()
      observer.disconnect()
      clearTimeout(imeTimer)
    }
  })

  $effect(() => {
    sound.enabled = game.soundEnabled
  })

  // Đổi ngày/đêm khi đang tạm dừng vẫn phải vẽ lại.
  $effect(() => {
    void game.isNight
    untrack(() => draw(0))
  })
</script>

<svelte:window {onkeydown} onblur={pause} />
<svelte:document onvisibilitychange={() => document.hidden && pause()} />

<div class={['stage', { 'has-hint': game.hint !== 'none' }]}>
  <section class="card" aria-label="Màn chơi của Miu">
    <canvas bind:this={canvas}></canvas>
    <Hud
      {level}
      isPaused={phase === 'paused'}
      ontogglepause={togglePause}
      onrestart={start}
      onexit={exit}
    />

    {#if showImeHint}
      <p class="ime-hint" role="status">
        Bộ gõ tiếng Việt đang bật. Hãy chuyển Unikey sang chữ <strong>E</strong> để gõ đúng.
      </p>
    {/if}

    {#if phase === 'paused'}
      <div class="paused">
        <div class="paused-box">
          <Pause size={28} color="var(--btn-primary)" />
          <h2>ĐANG TẠM DỪNG</h2>
          <p>Nhấn <strong>ESC</strong> hoặc nút Tiếp tục để chơi tiếp</p>
          <div class="actions">
            <Button onclick={togglePause}><PlayIcon size={15} />Tiếp tục</Button>
            <Button variant="secondary" onclick={exit}>
              <SlidersHorizontal size={15} />Đổi màn
            </Button>
          </div>
        </div>
      </div>
    {/if}
  </section>

  {#if game.hint === 'keyboard'}
    <VirtualKeyboard {activeChar} onpress={press} />
  {:else if game.hint === 'hands'}
    <Hands {activeChar} />
  {/if}
</div>

<!-- Ngoài .stage: container query khiến position: fixed bên trong không phủ hết màn hình. -->
{#if phase === 'over'}
  <GameOverModal onrestart={start} onexit={exit} />
{/if}

<style>
  .stage {
    position: relative;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    container-type: size;
  }
  .stage.has-hint {
    justify-content: space-evenly;
  }

  /* Khung game lớn nhất có thể mà vẫn đúng tỉ lệ 1000:560. */
  .card {
    position: relative;
    flex-shrink: 0;
    width: min(100cqw, 100cqh * 1000 / 560);
    aspect-ratio: 1000 / 560;
    overflow: hidden;
    border: 1px solid var(--card-border);
    border-radius: 20px;
    background: var(--sky);
    box-shadow: 0 16px 48px rgba(80, 65, 32, 0.12);
    container-type: inline-size;
  }
  .has-hint .card {
    width: min(100cqw, 70cqh * 1000 / 560);
  }
  canvas {
    display: block;
    width: 100%;
    height: 100%;
  }

  .ime-hint {
    position: absolute;
    inset: auto 12px 12px;
    z-index: 20;
    margin: 0 auto;
    width: fit-content;
    padding: 8px 14px;
    border-radius: 12px;
    background: #7a2e1f;
    color: #fff8e8;
    font-size: 13px;
    text-align: center;
  }

  .paused {
    position: absolute;
    inset: 0;
    z-index: 50;
    display: grid;
    place-items: center;
    background: color-mix(in srgb, var(--shell) 85%, transparent);
  }
  .paused-box {
    max-width: 92%;
    padding: 20px 28px;
    display: flex;
    flex-direction: column;
    align-items: center;
    border: 1px solid var(--card-border);
    border-radius: 22px;
    background: var(--shell);
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.2);
    text-align: center;
  }
  h2 {
    margin: 8px 0 6px;
    font-size: 18px;
    font-weight: 800;
    letter-spacing: 0.05em;
  }
  .paused p {
    margin: 0 0 16px;
    color: var(--muted);
    font-size: 13px;
  }
  .actions {
    display: flex;
    gap: 12px;
  }

  /* Khung game rất thấp trên điện thoại: chỉ giữ phần cần thiết. */
  @container (max-width: 480px) {
    .paused-box {
      padding: 10px 14px;
    }
    .paused-box > :global(svg) {
      display: none;
    }
    .paused p {
      margin-bottom: 10px;
    }
  }
</style>
