// src/features/leaderboard/mocks.ts
// Local fixture data so the leaderboard can be exercised without a live backend (VITE_USE_MOCK_STUDY=true).
// Preview the error states by also setting VITE_MOCK_LEAGUE_STATE to `unassigned` or `not_found`.
// This validates screen flow only, not the real API contract.
import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios'
import type { CurrentLeagueResponse, LeaderboardEntry, LeaderboardResponse } from './types'

const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))

const NAMES = [
  'Alice', 'Bob', 'Chidi', 'Dara', 'Esther', 'Femi', 'Grace', 'Samuel', 'Halima', 'Ife',
  'Jide', 'Kemi', 'Lola', 'Musa', 'Ngozi', 'Ola', 'Peter', 'Queen', 'Rasheed', 'Seun',
  'Tolu', 'Uche', 'Vera', 'Wale', 'Xavier', 'Yemi', 'Zainab', 'Ade', 'Bisi', 'Chuka',
]

const PLAYER_RANK = 8
const PLAYER_XP = 3450

// Ranks 1-8 fall evenly from 6500 to the player's 3450; ranks 9-30 continue down to 60.
function xpFor(rank: number): number {
  return rank <= PLAYER_RANK
    ? Math.round(6500 - (rank - 1) * ((6500 - PLAYER_XP) / (PLAYER_RANK - 1)))
    : Math.round(3400 - (rank - 9) * ((3400 - 60) / 21))
}

const ENTRIES: LeaderboardEntry[] = NAMES.map((username, i) => ({
  rank: i + 1,
  username,
  weekly_xp: xpFor(i + 1),
}))

function apiError(status: number, error_code: string, message: string): AxiosError {
  const response: AxiosResponse = {
    data: { status: 'error', error_code, message },
    status,
    statusText: '',
    headers: {},
    config: { headers: new AxiosHeaders() },
  }
  return new AxiosError(message, 'ERR_BAD_REQUEST', undefined, undefined, response)
}

function maybeThrow() {
  const state = import.meta.env.VITE_MOCK_LEAGUE_STATE
  if (state === 'unassigned') {
    throw apiError(403, 'LEAGUE_NOT_ASSIGNED', 'You must complete at least one lesson this week to be placed in a league.')
  }
  if (state === 'not_found') {
    throw apiError(404, 'LEAGUE_GROUP_NOT_FOUND', 'Your current league group could not be found. It may have ended or been reset.')
  }
}

export async function mockGetCurrentLeague(): Promise<CurrentLeagueResponse> {
  await delay()
  maybeThrow()
  return {
    league: { id: 3, name: 'Gold' },
    group: { id: 101 },
    player: { rank: PLAYER_RANK, weekly_xp: PLAYER_XP },
  }
}

export async function mockGetLeaderboard(): Promise<LeaderboardResponse> {
  await delay()
  maybeThrow()
  return {
    league: { id: 3, name: 'Gold' },
    group: { id: 101, ends_at: new Date(Date.now() + (2 * 24 + 5) * 3_600_000).toISOString() },
    promotion_cutoff: 5,
    demotion_cutoff: 26,
    player: { rank: PLAYER_RANK, weekly_xp: PLAYER_XP },
    leaderboard: ENTRIES,
  }
}
