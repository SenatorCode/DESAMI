// src/features/clutch/hooks/useClutch.ts
import { useQuery } from '@tanstack/react-query'
import { getClutch } from '../api'

const POLL_INTERVAL_MS = 2000 // v2.8 §4.5 step 2: poll the same endpoint every 2 seconds

export const clutchQueryKey = (sessionId: string, minutes: number | null) =>
  ['clutch', sessionId, minutes] as const

/**
 * `minutes === null` means the student hasn't picked a time budget yet, so nothing is fetched
 * (and generation isn't triggered).
 */
export function useClutch(sessionId: string, minutes: number | null) {
  return useQuery({
    queryKey: clutchQueryKey(sessionId, minutes),
    queryFn: () => getClutch(sessionId, minutes as number),
    enabled: minutes !== null,
    refetchInterval: (query) => {
      if (query.state.status === 'error') return false
      const status = query.state.data?.status
      return status === 'queued' || status === 'processing' ? POLL_INTERVAL_MS : false
    },
  })
}
