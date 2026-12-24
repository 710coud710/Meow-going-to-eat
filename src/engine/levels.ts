import type { LevelConfig } from './types'

const HOME_ROW = [...'asdfjkl']
const ALPHABET = [...'abcdefghijklmnopqrstuvwxyz']

// speed và spawnIntervalMs phải thỏa công thức ở mục "Màn chơi" trong specs/spec.md.
// Test levels.spec.ts kiểm tra điều đó, kèm mô phỏng người gõ.
export const LEVELS: [LevelConfig, ...LevelConfig[]] = [
  {
    id: 1,
    name: 'SIÊU DỄ',
    difficultyBadge: 'Ký tự đơn',
    subtitle: 'Tập làm quen với gõ phím',
    stages: [
      {
        scoreThreshold: 0,
        targetWpm: 15,
        pool: HOME_ROW,
        speed: 2.2,
        spawnIntervalMs: 2500,
        hasObstacles: false,
      },
      {
        scoreThreshold: 100,
        targetWpm: 15,
        pool: ALPHABET,
        speed: 2.6,
        spawnIntervalMs: 2300,
        hasObstacles: true,
      },
      {
        scoreThreshold: 300,
        targetWpm: 15,
        pool: ALPHABET,
        speed: 3,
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
    stages: [
      {
        scoreThreshold: 0,
        targetWpm: 25,
        pool: ['cat', 'paw', 'run', 'yum', 'bite', 'eat', 'cup', 'sun'],
        speed: 2.6,
        spawnIntervalMs: 2750,
        hasObstacles: false,
      },
      {
        scoreThreshold: 150,
        targetWpm: 32,
        pool: ['fish', 'milk', 'meow', 'tuna', 'fast', 'jump', 'play', 'food', 'snack'],
        speed: 2.55,
        spawnIntervalMs: 2700,
        hasObstacles: true,
      },
      {
        scoreThreshold: 450,
        targetWpm: 40,
        pool: ['salmon', 'burger', 'escape', 'kitten', 'sprint', 'rocket', 'safety', 'master'],
        speed: 2.55,
        spawnIntervalMs: 2600,
        hasObstacles: true,
      },
    ],
  },
  {
    id: 3,
    name: 'DỄ',
    difficultyBadge: 'Từ vựng phổ thông',
    subtitle: 'Phản xạ nhanh với các từ hàng ngày',
    stages: [
      {
        scoreThreshold: 0,
        targetWpm: 50,
        pool: ['lightning', 'speedrun', 'keyboard', 'champion', 'warrior', 'mystery'],
        speed: 2.05,
        spawnIntervalMs: 3050,
        hasObstacles: true,
      },
      {
        scoreThreshold: 300,
        targetWpm: 60,
        pool: [
          'supercat',
          'ultimate',
          'legendary',
          'perfection',
          'catpower',
          'victory',
          'olympian',
        ],
        speed: 2.2,
        spawnIntervalMs: 2850,
        hasObstacles: true,
      },
    ],
  },
]
