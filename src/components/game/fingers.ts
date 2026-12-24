/** Bảng ngón tay khi gõ 10 ngón. Bàn phím ảo và hình bàn tay cùng dùng, nên màu luôn khớp nhau. */

export const ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']
/** Các hàng phím thật nằm lệch nhau, tính theo bề rộng một phím. */
const ROW_SHIFT = [0, 0.25, 0.75]

export interface Finger {
  name: string
  hand: 'tay trái' | 'tay phải'
  keys: string
  color: string
  /** Vị trí ngang của phím mà ngón này đặt lên khi nghỉ (A S D F, J K L ;). */
  home: number
}

/** Từ ngón út trái sang ngón út phải. */
export const FINGERS: Finger[] = [
  { name: 'Ngón út', hand: 'tay trái', keys: 'qaz', color: '#ec4899', home: 0.25 },
  { name: 'Ngón áp út', hand: 'tay trái', keys: 'wsx', color: '#a855f7', home: 1.25 },
  { name: 'Ngón giữa', hand: 'tay trái', keys: 'edc', color: '#3b82f6', home: 2.25 },
  { name: 'Ngón trỏ', hand: 'tay trái', keys: 'rfvtgb', color: '#06b6d4', home: 3.25 },
  { name: 'Ngón trỏ', hand: 'tay phải', keys: 'yhnujm', color: '#10b981', home: 6.25 },
  { name: 'Ngón giữa', hand: 'tay phải', keys: 'ik', color: '#84cc16', home: 7.25 },
  { name: 'Ngón áp út', hand: 'tay phải', keys: 'ol', color: '#eab308', home: 8.25 },
  { name: 'Ngón út', hand: 'tay phải', keys: 'p', color: '#f97316', home: 9.25 },
]

/** Vị trí trong FINGERS của ngón gõ phím này; -1 nếu không có. */
export const fingerIndex = (key: string) =>
  key === '' ? -1 : FINGERS.findIndex((f) => f.keys.includes(key))

/** Ngón tay phải rời vị trí nghỉ bao xa: dx theo bề rộng phím, dy là -1 (hàng trên), 0 hoặc 1. */
export function reach(key: string) {
  const row = ROWS.findIndex((r) => r.includes(key))
  const { home } = FINGERS[fingerIndex(key)]!
  return { dx: ROWS[row]!.indexOf(key) + ROW_SHIFT[row]! - home, dy: row - 1 }
}
