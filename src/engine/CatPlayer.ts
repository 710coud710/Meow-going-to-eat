import { GROUND_Y } from './constants'

const CAT_HEIGHT = 46
export const CAT_REST_Y = GROUND_Y - CAT_HEIGHT
const GRAVITY = 0.62
const INVINCIBLE_STEPS = 60
export const EAT_POSE_STEPS = 20
const HURT_POSE_STEPS = 30

export class CatPlayer {
  readonly x = 140
  y = CAT_REST_Y
  vy = 0
  grounded = true
  pose: 'normal' | 'eat' | 'hurt' = 'normal'
  poseSteps = 0
  invincibleSteps = 0
  ticks = 0

  get isInvincible() {
    return this.invincibleSteps > 0
  }

  jump(velocity: number) {
    this.vy = velocity
    this.grounded = false
  }

  eat() {
    this.pose = 'eat'
    this.poseSteps = EAT_POSE_STEPS
  }

  hurt() {
    this.pose = 'hurt'
    this.poseSteps = HURT_POSE_STEPS
    this.invincibleSteps = INVINCIBLE_STEPS
  }

  step() {
    this.ticks++
    if (this.invincibleSteps > 0) this.invincibleSteps--
    if (this.poseSteps > 0 && --this.poseSteps === 0) this.pose = 'normal'

    if (this.grounded) return
    this.y += this.vy
    this.vy += GRAVITY
    if (this.y >= CAT_REST_Y) {
      this.y = CAT_REST_Y
      this.vy = 0
      this.grounded = true
    }
  }
}
