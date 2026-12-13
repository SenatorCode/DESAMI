// src/features/leaderboard/hooks/useLeague.ts
import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getCurrentLeague, getLeaderboard } from '../api'

/** Invalidate `leagueKeys.all` after anything that can change XP (module or quiz saves). */
export const leagueKeys = {
  all: ['league'] as const,
  current: ['league', 'current'] as const,
  board: ['league', 'leaderboard'] as const,
}

const REFRESH_MS = 60_000

/** Other players earn XP while you're looking, so keep the board fresh (paused in background tabs). */
const refetchWhileHealthy = (query: { state: { status: string } }) =>
  query.state.status === 'error' ? false : REFRESH_MS

export function useLeaderboard() {
  return useQuery({
    queryKey: leagueKeys.board,
    queryFn: getLeaderboard,
    refetchInterval: refetchWhileHealthy,
  })
}

export function useCurrentLeague() {
  return useQuery({
    queryKey: leagueKeys.current,
    queryFn: getCurrentLeague,
    refetchInterval: refetchWhileHealthy,
  })
}

/** Re-renders on an interval so "ends in 2d 5h" stays correct without a refetch. */
export function useNow(intervalMs = 30_000): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}
