export type GameMode = 'letters' | 'words'

export type ItemType = 'food' | 'obstacle'

export interface LevelStage {
  scoreThreshold: number
  stageName: string
  pool: string[]
  speed: number
  spawnIntervalMs: number
  hasObstacles: boolean
}

export interface LevelConfig {
  id: number
  name: string
  difficultyBadge: string
  subtitle: string
  description: string
  mode: GameMode
  stages: LevelStage[]
  bgColor: string
  groundColor: string
}

export interface GameItem {
  id: number
  type: ItemType
  x: number
  y: number
  width: number
  height: number
  label: string // Character or word to type
  typedLength: number // Characters typed so far
  points: number
  icon: string
  color: string
  isTarget?: boolean
  defeated?: boolean
  isReady?: boolean // Gõ xong chữ, đợi đồ ăn đến gần mèo mới nhảy
}

export type CatAction = 'run' | 'jump' | 'eat' | 'hurt' | 'super'

export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: string
  size: number
  text?: string
}

export interface FloatingText {
  id: number
  x: number
  y: number
  text: string
  color: string
  life: number
  maxLife: number
}
