<script lang="ts">
  import Paw from '../icons/Paw.svelte'
  import { FINGERS, fingerIndex, reach } from './fingers'

  let { activeChar }: { activeChar: string } = $props()

  const WIDTH = 600
  const KEY_X = 28
  const KEY_Y = 22
  // Tay trái, từ ngón út đến ngón trỏ. Tay phải là hình đối xứng.
  const SHAPES = [
    { tipX: 64, tipY: 108, baseX: 82, baseY: 156 },
    { tipX: 98, tipY: 86, baseX: 106, baseY: 148 },
    { tipX: 132, tipY: 79, baseX: 131, baseY: 146 },
    { tipX: 166, tipY: 90, baseX: 156, baseY: 150 },
  ]
  const FINGER_SHAPES = FINGERS.map((finger, i) => {
    const shape = SHAPES[Math.min(i, 7 - i)]!
    const x = (left: number) => (finger.hand === 'tay trái' ? left : WIDTH - left)
    return { ...shape, tipX: x(shape.tipX), baseX: x(shape.baseX) }
  })

  const active = $derived.by(() => {
    const index = fingerIndex(activeChar)
    if (index < 0) return null
    const shape = FINGER_SHAPES[index]!
    const { dx, dy } = reach(activeChar)
    const tipX = shape.tipX + dx * KEY_X
    const tipY = shape.tipY + dy * KEY_Y
    const line = `M${shape.baseX} ${shape.baseY} L${tipX} ${tipY}`
    return { ...FINGERS[index]!, index, tipX, tipY, line }
  })
</script>

{#snippet palm(part: string)}
  <!-- Tay trái, rồi tay phải đối xứng qua trục giữa -->
  {#each ['', `matrix(-1 0 0 1 ${WIDTH} 0)`] as transform (transform)}
    <g class={part} {transform}>
      <rect x="70" y="138" width="98" height="90" rx="26" />
      <path d="M158 190 L206 150" />
    </g>
  {/each}
{/snippet}

<svg class="hands" viewBox="0 0 {WIDTH} 190" role="img" aria-label="Gợi ý ngón tay">
  <!-- Vẽ mọi đường viền trước, mọi phần găng sau, để các phần liền thành một bàn tay. -->
  {#each ['outline', 'glove'] as part (part)}
    {@render palm(part)}
    {#each FINGER_SHAPES as f, i (i)}
      {#if i !== active?.index}
        <path class={part} d="M{f.baseX} {f.baseY} L{f.tipX} {f.tipY}" />
      {/if}
    {/each}
  {/each}
  {#each FINGER_SHAPES as f, i (i)}
    {#if i !== active?.index}
      <circle cx={f.tipX} cy={f.tipY} r="6" fill={FINGERS[i]!.color} />
    {/if}
  {/each}

  {#if active}
    {#key activeChar}
      <g class="key" transform="translate({active.tipX} {active.tipY - 26})">
        <rect x="-17" y="-17" width="34" height="34" rx="7" stroke={active.color} />
        <text y="4">{activeChar.toUpperCase()}</text>
      </g>
      <g class="tapping">
        <path class="outline" d={active.line} />
        <path class="glove" d={active.line} style:stroke={active.color} />
        <circle class="nail" cx={active.tipX} cy={active.tipY} r="6" />
      </g>
    {/key}
    <!-- Vẽ lại lòng găng để che gốc ngón tay đang gõ -->
    {@render palm('glove')}
    <text class="name" x={WIDTH / 2} y="92">{active.name}</text>
    <text class="hand" x={WIDTH / 2} y="114">{active.hand}</text>
  {:else}
    <text class="hand" x={WIDTH / 2} y="92">Đặt tay ở hàng</text>
    <text class="name" x={WIDTH / 2} y="114">ASDF – JKL;</text>
  {/if}
  {#each [119, WIDTH - 119] as x (x)}
    <g class="paw" transform="translate({x - 13} 160)"><Paw size={26} /></g>
  {/each}
</svg>

<style>
  .hands {
    /* Cao nhất bằng phần .stage chừa ra bên dưới khung game */
    width: min(100%, 26cqh * 600 / 190, 600px);
    aspect-ratio: 600 / 190;
    flex-shrink: 0;
    border: 1px solid var(--card-border);
    border-radius: 16px;
    background: color-mix(in srgb, var(--shell) 88%, white 12%);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.05);
  }
  .outline,
  .glove {
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .outline {
    fill: #29352f;
    stroke: #29352f;
    stroke-width: 31;
  }
  .glove {
    fill: #fffaf0;
    stroke: #fffaf0;
    stroke-width: 26;
  }
  .outline rect {
    stroke-width: 5;
  }
  .glove rect {
    stroke: none;
  }
  .nail {
    fill: rgba(255, 255, 255, 0.75);
  }
  .paw {
    color: #d9c9a8;
  }

  .key rect {
    fill: #ffffff;
    stroke-width: 3;
  }
  text {
    fill: var(--ink);
    font-weight: 800;
    text-anchor: middle;
  }
  .key text {
    fill: #29352f;
    font-size: 20px;
  }
  .name {
    font-size: 18px;
  }
  .hand {
    fill: var(--muted);
    font-size: 15px;
    font-weight: 700;
  }

  /* Ngón tay nhấp xuống phím như đang gõ */
  .tapping {
    animation: tap 0.35s infinite alternate ease-in-out;
  }
  @keyframes tap {
    from {
      transform: translateY(5px);
    }
    to {
      transform: translateY(-3px);
    }
  }
</style>
