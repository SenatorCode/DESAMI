// src/features/leaderboard/api.ts
import { api } from '@/lib/axios'
import { MalformedResponseError } from '@/lib/apiError'
import type { CurrentLeagueResponse, LeaderboardResponse } from './types'
import * as mocks from './mocks'

// Same flag the Study, Quiz and Clutch mocks use.
const USE_MOCKS = import.meta.env.VITE_USE_MOCK_STUDY === 'true'

/** Endpoint 15. Compact "which league and what rank am I" call, cheap enough for the dashboard. */
export async function getCurrentLeague(): Promise<CurrentLeagueResponse> {
  if (USE_MOCKS) return mocks.mockGetCurrentLeague()
  const { data } = await api.get<CurrentLeagueResponse>('/api/leagues/current/')
  if (!data?.league || !data.player) {
    console.error('[leaderboard] Endpoint 15 response is missing league or player. Got:', data)
    throw new MalformedResponseError('Your league information came back incomplete. Please try again.')
  }
  return data
}

/** Endpoint 16. The full group leaderboard plus the cutoffs and the group's end time. */
export async function getLeaderboard(): Promise<LeaderboardResponse> {
  if (USE_MOCKS) return mocks.mockGetLeaderboard()
  const { data } = await api.get<LeaderboardResponse>('/api/leagues/current/leaderboard/')
  if (!data?.league || !data.group || !data.player || !Array.isArray(data.leaderboard)) {
    console.error('[leaderboard] Endpoint 16 response is missing required fields. Got:', data)
    throw new MalformedResponseError('The leaderboard came back incomplete. Please try again.')
  }
  return {
    ...data,
    promotion_cutoff: data.promotion_cutoff ?? null,
    demotion_cutoff: data.demotion_cutoff ?? null,
    // The docs list entries by rank; sort anyway so a reordered response can't scramble the board.
    leaderboard: [...data.leaderboard].sort((a, b) => a.rank - b.rank),
  }
}
