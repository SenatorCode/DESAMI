// src/features/achievements/utils.ts
import type { AchievementItem, AchievementProgress } from './types'

/** 0-100, clamped. A zero target (bad data) reads as 0 rather than NaN. */
export function progressPercent({ current, target }: AchievementProgress): number {
  if (!Number.isFinite(current) || !Number.isFinite(target) || target <= 0) return 0
  return Math.min(100, Math.max(0, Math.round((current / target) * 100)))
}

/** The backend may report current above target for a locked item mid-evaluation; never show 12 / 10. */
export function displayProgress({ current, target }: AchievementProgress): string {
  return `${Math.min(current, target).toLocaleString()} / ${target.toLocaleString()}`
}

export function summarize(items: AchievementItem[]) {
  const unlocked = items.filter((a) => a.unlocked)
  return {
    total: items.length,
    unlockedCount: unlocked.length,
    xpEarned: unlocked.reduce((sum, a) => sum + a.xp_reward, 0),
    xpAvailable: items.reduce((sum, a) => sum + a.xp_reward, 0),
  }
}

export function formatUnlockedDate(iso: string | null): string | null {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}
