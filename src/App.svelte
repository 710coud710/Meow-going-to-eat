<script lang="ts">
  import Fish from './components/icons/Fish.svelte'
  import Moon from './components/icons/Moon.svelte'
  import Paw from './components/icons/Paw.svelte'
  import Sun from './components/icons/Sun.svelte'
  import { navigate, router } from './router.svelte'
  import { game } from './state/game.svelte'
  import Home from './views/Home.svelte'
  import Play from './views/Play.svelte'

  const route = $derived(router.route)
  const isPlaying = $derived(route.name === 'play')
  const themeLabel = $derived(game.isNight ? 'Chuyển sang ban ngày' : 'Chuyển sang ban đêm')

  $effect(() => {
    document.body.classList.toggle('night', game.isNight)
  })

  function goHome(e: MouseEvent) {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return // mở tab mới như liên kết bình thường
    e.preventDefault()
    navigate('/')
  }
</script>

<div class={['shell', { playing: isPlaying }]}>
  <header class="topbar">
    <a href={import.meta.env.BASE_URL} class="brand" onclick={goHome}>
      <span class="brand-paw"><Paw size={16} /></span>
      MIU ĐI ĂN
    </a>

    <div class="status">
      {#if game.highScore > 0}
        <div class="score-pill">
          <span class="fish"><Fish dark={game.isNight} /></span>
          <strong>{game.highScore}</strong>
          <span class="unit">kỷ lục</span>
        </div>
      {/if}
      <button
        class="theme-toggle"
        onclick={() => game.toggleNight()}
        title={themeLabel}
        aria-label={themeLabel}
      >
        <span class={{ active: !game.isNight }}><Sun /></span>
        <span class={{ active: game.isNight }}><Moon /></span>
        <i class={{ 'to-night': game.isNight }}></i>
      </button>
    </div>
  </header>

  <main>
    {#if route.name === 'play'}
      {#key route.levelId}
        <Play levelId={route.levelId} />
      {/key}
    {:else}
      <Home />
    {/if}
  </main>
</div>

<style>
  .shell {
    width: min(1180px, 100% - 40px);
    min-height: 100vh;
    margin: 0 auto;
    padding: 16px 0 32px;
    display: flex;
    flex-direction: column;
  }
  .shell.playing {
    width: min(1750px, 100% - 24px);
    height: 100vh;
    height: 100dvh;
    min-height: 0;
    padding: 6px 0 8px;
  }
  main {
    flex: 1;
    min-height: 0;
  }

  .topbar {
    height: 56px;
    margin-bottom: 12px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .playing .topbar {
    height: 40px;
    margin-bottom: 4px;
  }
  .brand {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    color: inherit;
    font-size: 16px;
    font-weight: 800;
    letter-spacing: 0.08em;
    text-decoration: none;
  }
  .brand-paw {
    width: 38px;
    height: 38px;
    display: grid;
    place-items: center;
    border: 1px solid var(--card-border);
    border-radius: 50%;
    background: color-mix(in srgb, var(--sky) 38%, transparent);
    color: #d47a52;
  }
  .status {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .score-pill {
    height: 40px;
    padding: 0 16px 0 9px;
    display: flex;
    align-items: center;
    gap: 6px;
    border: 1px solid var(--card-border);
    border-radius: 22px;
    background: color-mix(in srgb, var(--shell) 80%, white 10%);
    font-size: 15px;
    white-space: nowrap;
  }
  .fish {
    width: 32px;
    height: 24px;
  }
  .unit {
    color: var(--muted);
    font-size: 12px;
    font-weight: 700;
  }

  .theme-toggle {
    position: relative;
    width: 76px;
    height: 40px;
    padding: 4px;
    display: flex;
    align-items: center;
    justify-content: space-around;
    border: 1px solid var(--card-border);
    border-radius: 22px;
    background: color-mix(in srgb, var(--shell) 80%, white 10%);
    color: var(--muted);
    cursor: pointer;
  }
  .theme-toggle:hover {
    border-color: var(--ink);
  }
  .theme-toggle span {
    z-index: 2;
    width: 17px;
    height: 17px;
  }
  .theme-toggle .active {
    color: #4b493d;
  }
  .theme-toggle i {
    position: absolute;
    z-index: 1;
    left: 5px;
    top: 5px;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: #f4c85c;
    transition:
      transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1),
      background 0.3s;
  }
  .theme-toggle .to-night {
    transform: translateX(36px);
    background: #dce3df;
  }

  @media (max-width: 480px) {
    .unit {
      display: none;
    }
  }
</style>
