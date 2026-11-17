import type { LevelConfig } from './types'

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: 'SIÊU DỄ',
    difficultyBadge: 'Ký tự đơn',
    subtitle: 'Tập làm quen với gõ phím',
    description: 'Bắt đầu từ phím hàng giữa (A, S, D, F, J, K, L), sau đó tự động mở rộng toàn bộ bảng chữ cái và thêm cạm bẫy.',
    mode: 'letters',
    bgColor: '#70c5ce', // Sky blue
    groundColor: '#58a038', // Green grass
    stages: [
      {
        scoreThreshold: 0,
        stageName: 'Giai đoạn 1: Hàng phím cơ sở',
        pool: ['a', 's', 'd', 'f', 'j', 'k', 'l'],
        speed: 2.2,
        spawnIntervalMs: 2500,
        hasObstacles: false,
      },
      {
        scoreThreshold: 15,
        stageName: 'Giai đoạn 2: Mở rộng hàng trên & dưới',
        pool: [
          'a', 's', 'd', 'f', 'j', 'k', 'l',
          'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p',
          'z', 'x', 'c', 'v', 'b', 'n', 'm'
        ],
        speed: 2.6,
        spawnIntervalMs: 2300,
        hasObstacles: true,
      },
      {
        scoreThreshold: 35,
        stageName: 'Giai đoạn 3: Toàn bàn phím & Tăng tốc',
        pool: [
          'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm',
          'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z'
        ],
        speed: 3.0,
        spawnIntervalMs: 2100,
        hasObstacles: true,
      },
    ],
  },
  {
    id: 2,
    name: 'KHÁ DỄ',
    difficultyBadge: 'Từ đơn',
    subtitle: 'Từ đơn ngắn, tập ghép chữ',
    description: 'Bắt đầu từ các từ 2-3 chữ cái dễ gõ, sau đó độ dài và tốc độ sẽ tăng dần theo thời gian.',
    mode: 'words',
    bgColor: '#5c94fc', // Mario blue
    groundColor: '#d88b48', // Brick brown
    stages: [
      {
        scoreThreshold: 0,
        stageName: 'Giai đoạn 1: Từ ngắn 2 - 3 ký tự',
        pool: ['cat', 'paw', 'run', 'yum', 'bite', 'eat', 'cup', 'sun'],
        speed: 3.0,
        spawnIntervalMs: 2400,
        hasObstacles: false,
      },
      {
        scoreThreshold: 25,
        stageName: 'Giai đoạn 2: Từ thông dụng 4 - 5 ký tự',
        pool: ['fish', 'milk', 'meow', 'tuna', 'fast', 'jump', 'play', 'food', 'snack'],
        speed: 3.5,
        spawnIntervalMs: 2200,
        hasObstacles: true,
      },
      {
        scoreThreshold: 55,
        stageName: 'Giai đoạn 3: Từ ghép & Chó dữ rượt đuổi',
        pool: ['salmon', 'burger', 'escape', 'kitten', 'sprint', 'rocket', 'safety', 'master'],
        speed: 4.0,
        spawnIntervalMs: 2000,
        hasObstacles: true,
      },
    ],
  },
  {
    id: 3,
    name: 'DỄ',
    difficultyBadge: 'Từ vựng phổ thông',
    subtitle: 'Phản xạ nhanh với các từ hàng ngày',
    description: 'Thử thách phản xạ đỉnh cao với các từ dài và tốc độ phi nước đại.',
    mode: 'words',
    bgColor: '#4a154b', // Royal purple
    groundColor: '#2b0933',
    stages: [
      {
        scoreThreshold: 0,
        stageName: 'Giai đoạn 1: Từ vựng nâng cao',
        pool: ['lightning', 'speedrun', 'keyboard', 'champion', 'warrior', 'mystery'],
        speed: 4.1,
        spawnIntervalMs: 2000,
        hasObstacles: true,
      },
      {
        scoreThreshold: 50,
        stageName: 'Giai đoạn 2: Tốc độ phi mã & Siêu cấp',
        pool: ['supercat', 'ultimate', 'legendary', 'perfection', 'catpower', 'victory', 'olympian'],
        speed: 4.7,
        spawnIntervalMs: 1800,
        hasObstacles: true,
      },
    ],
  },
]
