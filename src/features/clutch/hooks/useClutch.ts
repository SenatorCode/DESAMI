// src/features/clutch/hooks/useClutch.ts
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { achievementKeys } from '@/features/achievements/hooks/useAchievements'
import { getClutch } from '../api'

const POLL_INTERVAL_MS = 2000 // v2.8 §4.5 step 2: poll the same endpoint every 2 seconds

export const clutchQueryKey = (sessionId: string, minutes: number | null) =>
  ['clutch', sessionId, minutes] as const

/**
 * `minutes === null` means the student hasn't picked a time budget yet, so nothing is fetched
 * (and generation isn't triggered).
 */
export function useClutch(sessionId: string, minutes: number | null) {
  const queryClient = useQueryClient()
  return useQuery({
    queryKey: clutchQueryKey(sessionId, minutes),
    queryFn: async () => {
      const res = await getClutch(sessionId, minutes as number)
      // Generating a pack counts towards CLUTCH_* achievements. The backend unlocks them silently
      // (no new_achievements here), so refresh the list so they show up.
      if (res.status === 'completed') queryClient.invalidateQueries({ queryKey: achievementKeys.all })
      return res
    },
    enabled: minutes !== null,
    refetchInterval: (query) => {
      if (query.state.status === 'error') return false
      const status = query.state.data?.status
      return status === 'queued' || status === 'processing' ? POLL_INTERVAL_MS : false
    },
  })
}
