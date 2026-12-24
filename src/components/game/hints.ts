import EyeOff from '@lucide/svelte/icons/eye-off'
import Hand from '@lucide/svelte/icons/hand'
import Keyboard from '@lucide/svelte/icons/keyboard'
import type { Hint } from '../../state/game.svelte'

/** Các lựa chọn gợi ý ở trang chủ. Nút trong lúc chơi đổi lần lượt theo thứ tự này. */
export const HINTS: { id: Hint; name: string; Icon: typeof Hand }[] = [
  { id: 'keyboard', name: 'Bàn phím', Icon: Keyboard },
  { id: 'hands', name: 'Ngón tay', Icon: Hand },
  { id: 'none', name: 'Tắt', Icon: EyeOff },
]
