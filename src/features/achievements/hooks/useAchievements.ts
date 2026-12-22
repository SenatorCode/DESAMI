// src/features/achievements/hooks/useAchievements.ts
import { useQuery } from '@tanstack/react-query'
import { getAchievements } from '../api'

/** Invalidate `achievementKeys.all` after anything that can unlock or advance one. */
export const achievementKeys = {
  all: ['achievements'] as const,
}

export function useAchievements() {
  return useQuery({ queryKey: achievementKeys.all, queryFn: getAchievements })
}
