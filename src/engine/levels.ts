import type { LevelConfig } from './types'

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: 'Cơ Bản: Hàng Phím Cơ Sở',
    difficultyBadge: 'Dễ (Home Row)',
    subtitle: 'Tập đặt ngón chuẩn (Phím A, S, D, F, J, K, L)',
    description: 'Chỉ xuất hiện từng ký tự hàng giữa, tốc độ êm ái, thích hợp cho người mới bắt đầu.',
    mode: 'letters',
    pool: ['a', 's', 'd', 'f', 'j', 'k', 'l'],
    speed: 2.2,
    spawnIntervalMs: 2200,
    hasObstacles: false,
    bgColor: '#70c5ce', // Sky blue
    groundColor: '#58a038', // Green grass
  },
  {
    id: 2,
    name: 'Mở Rộng: Toàn Bộ Bảng Chữ Cái',
    difficultyBadge: 'Vừa (A - Z)',
    subtitle: '26 chữ cái ngẫu nhiên & Chướng ngại vật',
    description: 'Xuất hiện tất cả chữ cái từ A đến Z kèm các bẫy nhỏ cần phản xạ nhanh để nhảy qua.',
    mode: 'letters',
    pool: [
      'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm',
      'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z'
    ],
    speed: 2.8,
    spawnIntervalMs: 1900,
    hasObstacles: true,
    bgColor: '#5c94fc', // Classic Mario blue
    groundColor: '#d88b48', // Brick brown
  },
  {
    id: 3,
    name: 'Từ Vựng Ngắn: Mèo Đi Chợ',
    difficultyBadge: 'Khá (2 - 4 chữ)',
    subtitle: 'Từ vựng tiếng Anh cơ bản',
    description: 'Gõ liền mạch các từ ngắn (cat, fish, milk, meow, run, jump, paw, tuna...).',
    mode: 'words',
    pool: [
      'cat', 'fish', 'milk', 'meow', 'yum', 'run', 'jump', 'paw',
      'tail', 'tuna', 'fast', 'play', 'bite', 'good', 'food', 'snack'
    ],
    speed: 3.2,
    spawnIntervalMs: 2200,
    hasObstacles: true,
    bgColor: '#1c204b', // Night sky
    groundColor: '#394668',
  },
  {
    id: 4,
    name: 'Từ Vựng Trung Cấp: Trốn Chó Dữ',
    difficultyBadge: 'Khó (4 - 7 chữ)',
    subtitle: 'Từ ghép thông dụng & Tốc độ cao',
    description: 'Thử thách phản xạ với các từ dài hơn dưới áp lực tốc độ chạy nhanh.',
    mode: 'words',
    pool: [
      'salmon', 'escape', 'burger', 'hungry', 'kitten', 'sprint',
      'safety', 'master', 'wizard', 'speedy', 'rocket', 'cheese', 'action'
    ],
    speed: 3.8,
    spawnIntervalMs: 2000,
    hasObstacles: true,
    bgColor: '#db6b42', // Sunset orange
    groundColor: '#8a3c20',
  },
  {
    id: 5,
    name: 'Siêu Cấp: Vua Gõ Phím',
    difficultyBadge: 'Cực Khó (Thử thách)',
    subtitle: 'Từ vựng nâng cao & Tốc độ tối đa',
    description: 'Dành cho cao thủ gõ phím muốn thử thách giới hạn tốc độ và độ chính xác!',
    mode: 'words',
    pool: [
      'champion', 'supercat', 'ultimate', 'speedrun', 'keyboard',
      'lightning', 'perfection', 'legendary', 'catpower', 'victory'
    ],
    speed: 4.4,
    spawnIntervalMs: 1800,
    hasObstacles: true,
    bgColor: '#4a154b', // Royal purple
    groundColor: '#2b0933',
  },
]
