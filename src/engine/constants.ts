/** Mỗi bước mô phỏng dài 1/60 giây. Mọi bộ đếm trong engine tính bằng số bước. */
export const STEP_MS = 1000 / 60

/** Kích thước thế giới game. Code vẽ quy đổi sang điểm ảnh thật trong Renderer. */
export const WORLD_W = 1000
export const WORLD_H = 560
export const GROUND_Y = 452

/** Đổi `speed` trong levels.ts sang đơn vị game mỗi bước. */
export const SPEED_MULTIPLIER = 2.4

/** Vật thể có x lớn hơn giá trị này coi như chưa hiện ra. */
export const VISIBLE_X = 1000

/** Khi vật thể tới đây, mèo chạm vào nó. Đây cũng là hạn chót để gõ xong. */
export const CONTACT_X = 175
