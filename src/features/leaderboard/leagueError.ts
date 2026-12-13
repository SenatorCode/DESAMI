// src/features/leaderboard/leagueError.ts
import { ErrorCode, hasErrorCode, parseApiError } from '@/lib/apiError'

/**
 * 403 LEAGUE_NOT_ASSIGNED ("complete at least one lesson this week to be placed in a league").
 * This is a normal state for a new user, not a failure, so screens show an empty state for it.
 */
export function isLeagueNotAssigned(error: unknown): boolean {
  return hasErrorCode(error, ErrorCode.LEAGUE_NOT_ASSIGNED)
}

export function describeLeagueError(error: unknown): { title: string; message: string } {
  const parsed = parseApiError(error)
  switch (parsed.code) {
    case ErrorCode.LEAGUE_GROUP_NOT_FOUND:
      return {
        title: "Your league group isn't available",
        message: 'It may have ended or been reset. Try again in a moment.',
      }
    default:
      return {
        title: parsed.isNetworkError ? "Can't reach the server" : 'Could not load the leaderboard',
        message: parsed.message,
      }
  }
}
