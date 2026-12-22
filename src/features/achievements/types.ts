// src/features/achievements/types.ts

export interface AchievementProgress {
  current: number
  target: number
}

/** One row of Endpoint 22 (GET api/achievements/). */
export interface AchievementItem {
  id: string
  title: string
  description: string
  /** Full https URL. Empty or missing until the team uploads artwork, so always render a fallback. */
  icon: string
  xp_reward: number
  unlocked: boolean
  /** ISO timestamp, null while locked. */
  unlocked_at: string | null
  progress: AchievementProgress
}

export interface AchievementsResponse {
  achievements: AchievementItem[]
}
