// src/features/leaderboard/utils.ts
import type { LeaderboardEntry, LeaderboardResponse, LeaguePlayer, LeagueZone } from './types'

/**
 * ⚠️ Interpretation of the cutoffs (see LeaderboardResponse). A missing or non-positive cutoff
 * means that zone doesn't exist for this league.
 */
export function getZone(rank: number, promotionCutoff: number | null, demotionCutoff: number | null): LeagueZone {
  if (promotionCutoff != null && promotionCutoff > 0 && rank <= promotionCutoff) return 'promotion'
  if (demotionCutoff != null && demotionCutoff > 0 && rank >= demotionCutoff) return 'demotion'
  return 'safe'
}

/**
 * ⚠️ The profile has no username, so the user's own row is found by matching the `player`
 * object's rank and XP. Ask the backend dev for an `is_me` flag (or a username on Endpoint 3).
 */
export function isPlayerEntry(entry: LeaderboardEntry, player: LeaguePlayer): boolean {
  return entry.rank === player.rank && entry.weekly_xp === player.weekly_xp
}

export function playerIsListed(data: LeaderboardResponse): boolean {
  return data.leaderboard.some((e) => isPlayerEntry(e, data.player))
}

/** XP the player still needs to match the last promoted rank, or null if it can't be worked out. */
export function xpBehindPromotion(data: LeaderboardResponse): number | null {
  const cutoff = data.promotion_cutoff
  if (cutoff == null || cutoff <= 0 || data.player.rank <= cutoff) return null
  const entry = data.leaderboard.find((e) => e.rank === cutoff)
  if (!entry) return null
  return Math.max(0, entry.weekly_xp - data.player.weekly_xp)
}

/** "2d 5h", "5h 12m", "9m". Returns null once the time has passed. */
export function formatTimeLeft(ms: number): string | null {
  if (ms <= 0) return null
  const minutesTotal = Math.floor(ms / 60_000)
  const days = Math.floor(minutesTotal / 1440)
  const hours = Math.floor((minutesTotal % 1440) / 60)
  const minutes = minutesTotal % 60
  if (days > 0) return `${days}d ${hours}h`
  if (hours > 0) return `${hours}h ${minutes}m`
  return `${Math.max(1, minutes)}m`
}
