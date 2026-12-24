<script lang="ts">
  let { activeChar, onpress }: { activeChar: string; onpress: (key: string) => void } = $props()

  const ROWS = [[...'qwertyuiop'], [...'asdfghjkl'], [...'zxcvbnm']]

  // Màu theo ngón tay nên dùng khi gõ 10 ngón.
  const FINGERS: [keys: string, color: string][] = [
    ['qaz', '#ec4899'],
    ['wsx', '#a855f7'],
    ['edc', '#3b82f6'],
    ['rfvtgb', '#06b6d4'],
    ['yhnujm', '#10b981'],
    ['ik', '#84cc16'],
    ['ol', '#eab308'],
    ['p', '#f97316'],
  ]
  const fingerColor = (key: string) => FINGERS.find(([keys]) => keys.includes(key))?.[1]

  function press(e: PointerEvent, key: string) {
    e.preventDefault() // không cướp tiêu điểm của bàn phím thật
    onpress(key)
  }
</script>

<div class="keyboard" role="group" aria-label="Bàn phím ảo">
  {#each ROWS as row, i (i)}
    <div class="row">
      {#each row as key (key)}
        <button
          class={['key', { target: key === activeChar }]}
          style:border-bottom-color={fingerColor(key)}
          tabindex="-1"
          onpointerdown={(e) => press(e, key)}
        >
          {key.toUpperCase()}
          {#if key === 'f' || key === 'j'}<span class="bump"></span>{/if}
        </button>
      {/each}
    </div>
  {/each}
</div>

<style>
  .keyboard {
    width: 100%;
    max-width: 540px;
    padding: clamp(6px, 1vh, 10px) clamp(6px, 1.8vw, 16px);
    display: flex;
    flex-direction: column;
    gap: clamp(3px, 0.7vh, 6px);
    border: 1px solid var(--card-border);
    border-radius: 16px;
    background: color-mix(in srgb, var(--shell) 88%, white 12%);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.05);
    /* Chạm nhanh hai lần không phóng to trang */
    touch-action: manipulation;
  }
  .row {
    display: flex;
    justify-content: center;
    gap: clamp(3px, 0.5vw, 6px);
  }
  .key {
    position: relative;
    flex: 0 1 44px;
    height: clamp(30px, 5.5vh, 48px);
    padding: 0;
    display: grid;
    place-items: center;
    border: 1px solid var(--card-border);
    border-bottom-width: 3px;
    border-radius: 7px;
    background: color-mix(in srgb, var(--shell) 75%, white 25%);
    color: var(--ink);
    font: inherit;
    font-size: clamp(12px, 1.8vh, 16px);
    font-weight: 800;
    user-select: none;
    -webkit-user-select: none;
    cursor: pointer;
  }
  .key:active {
    filter: brightness(0.92);
  }
  .bump {
    position: absolute;
    bottom: 4px;
    width: 10px;
    height: 2px;
    border-radius: 1px;
    background: var(--muted);
  }
  .target {
    z-index: 1;
    border-color: var(--btn-primary);
    background: var(--btn-primary);
    color: #ffffff;
    box-shadow: 0 4px 14px rgba(212, 122, 82, 0.45);
    animation: key-pulse 0.6s infinite alternate ease-in-out;
  }
  @keyframes key-pulse {
    from {
      transform: translateY(-2px) scale(1.06);
    }
    to {
      transform: translateY(-4px) scale(1.12);
    }
  }
</style>
