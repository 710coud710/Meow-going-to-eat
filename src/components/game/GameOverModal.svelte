<script lang="ts">
  import Flame from '@lucide/svelte/icons/flame'
  import RotateCcw from '@lucide/svelte/icons/rotate-ccw'
  import SlidersHorizontal from '@lucide/svelte/icons/sliders-horizontal'
  import Star from '@lucide/svelte/icons/star'
  import Target from '@lucide/svelte/icons/target'
  import Trophy from '@lucide/svelte/icons/trophy'
  import Zap from '@lucide/svelte/icons/zap'
  import { game } from '../../state/game.svelte'
  import Paw from '../icons/Paw.svelte'
  import Button from '../ui/Button.svelte'

  let { onrestart, onexit }: { onrestart: () => void; onexit: () => void } = $props()

  const stats = $derived([
    { icon: Trophy, color: '#f59e0b', label: 'Điểm số', value: game.score },
    { icon: Star, color: '#8b9e5e', label: 'Kỷ lục màn này', value: game.levelHighScore },
    { icon: Flame, color: '#f43f5e', label: 'Combo cao nhất', value: `x${game.maxCombo}` },
    { icon: Zap, color: '#0ea5e9', label: 'Tốc độ gõ', value: `${game.wpm ?? '–'} WPM` },
    { icon: Target, color: '#10b981', label: 'Độ chính xác', value: `${game.accuracy}%` },
  ])
</script>

<div class="backdrop">
  <div class="card" role="dialog" aria-modal="true" aria-labelledby="game-over-title">
    <div class="paw"><Paw size={28} /></div>
    <h2 id="game-over-title">MÈO ĐÃ HẾT TIM!</h2>
    <p>Đừng nản lòng! Miu vẫn đang đói bụng và chờ bạn cùng tiếp tục luyện phím.</p>

    <dl>
      {#each stats as { icon: Icon, color, label, value } (label)}
        <div>
          <dt><Icon size={15} {color} />{label}</dt>
          <dd>{value}</dd>
        </div>
      {/each}
    </dl>

    <div class="actions">
      <Button onclick={onrestart}><RotateCcw size={15} />Chơi lại</Button>
      <Button variant="secondary" onclick={onexit}><SlidersHorizontal size={15} />Đổi màn</Button>
    </div>
    <small>Nhấn Enter để chơi lại ngay</small>
  </div>
</div>

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 100;
    padding: 16px;
    display: grid;
    place-items: center;
    overflow-y: auto;
    background: rgba(0, 0, 0, 0.65);
    animation: fade-in 0.3s ease;
  }
  .card {
    width: 100%;
    max-width: 400px;
    padding: 18px 20px 14px;
    display: flex;
    flex-direction: column;
    align-items: center;
    border: 1px solid var(--card-border);
    border-radius: 24px;
    background: var(--shell);
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
    color: var(--ink);
    text-align: center;
  }
  .paw {
    width: 56px;
    height: 56px;
    display: grid;
    place-items: center;
    border: 1px solid rgba(239, 68, 68, 0.3);
    border-radius: 20px;
    background: rgba(239, 68, 68, 0.12);
    color: #ef4444;
  }
  h2 {
    margin: 10px 0 4px;
    color: #ef4444;
    font-size: 20px;
    font-weight: 800;
    letter-spacing: 0.5px;
  }
  p {
    margin: 0;
    color: var(--muted);
    font-size: 13px;
    line-height: 1.4;
  }
  dl {
    width: 100%;
    margin: 14px 0;
    padding: 12px 18px;
    display: grid;
    gap: 9px;
    border: 1px solid var(--card-border);
    border-radius: 16px;
    background: color-mix(in srgb, var(--shell) 88%, white 12%);
    font-size: 13px;
  }
  dl div {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  dt {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--muted);
    font-weight: 600;
  }
  dd {
    margin: 0;
    font-weight: 800;
  }
  dl div:first-child dd {
    color: var(--btn-primary);
    font-size: 17px;
  }
  .actions {
    width: 100%;
    display: flex;
    gap: 10px;
  }
  small {
    margin-top: 10px;
    color: var(--muted);
    font-size: 11px;
  }
  @keyframes fade-in {
    from {
      opacity: 0;
    }
  }
</style>
