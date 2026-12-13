// src/features/leaderboard/types.ts
// Shapes follow DESAMI Architecture v2.8, Section 4.6 (Endpoints 15 and 16).

export interface LeagueInfo {
  id: number
  name: string
}

/** The signed-in user's own standing in their league group. */
export interface LeaguePlayer {
  rank: number
  weekly_xp: number
}

/** Endpoint 15: GET api/leagues/current/ */
export interface CurrentLeagueResponse {
  league: LeagueInfo
  group: { id: number }
  player: LeaguePlayer
}

export interface LeaderboardEntry {
  rank: number
  username: string
  weekly_xp: number
}

/** Endpoint 16: GET api/leagues/current/leaderboard/ */
export interface LeaderboardResponse {
  league: LeagueInfo
  group: { id: number; ends_at: string }
  /**
   * ⚠️ The docs give the values (5 and 26) but not the exact meaning. Interpreted as:
   * rank <= promotion_cutoff is promoted, rank >= demotion_cutoff is demoted.
   * null = this league has no such zone (top/bottom tier). Confirm with the backend dev.
   */
  promotion_cutoff: number | null
  demotion_cutoff: number | null
  player: LeaguePlayer
  leaderboard: LeaderboardEntry[]
}

export type LeagueZone = 'promotion' | 'demotion' | 'safe'
