// src/features/achievements/api.ts
import { api } from '@/lib/axios'
import { MalformedResponseError } from '@/lib/apiError'
import type { AchievementsResponse } from './types'
import * as mocks from './mocks'

// Same flag the Study, Quiz, Clutch and Leaderboard mocks use.
const USE_MOCKS = import.meta.env.VITE_USE_MOCK_STUDY === 'true'

/**
 * Endpoint 22. Every achievement with the user's state. The backend already groups them by rule
 * type and then by target, so the order is kept exactly as received.
 */
export async function getAchievements(): Promise<AchievementsResponse> {
  if (USE_MOCKS) return mocks.mockGetAchievements()
  const { data } = await api.get<AchievementsResponse>('/api/achievements/')
  if (!data || !Array.isArray(data.achievements)) {
    console.error('[achievements] Endpoint 22 response has no achievements array. Got:', data)
    throw new MalformedResponseError('Your achievements came back incomplete. Please try again.')
  }
  return {
    achievements: data.achievements.map((a) => ({
      ...a,
      icon: a.icon ?? '',
      unlocked_at: a.unlocked ? (a.unlocked_at ?? null) : null,
      progress: a.progress ?? { current: 0, target: 0 },
    })),
  }
}
