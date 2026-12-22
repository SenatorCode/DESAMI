// src/features/achievements/notify.tsx
import { toast } from 'sonner'
import type { Achievement } from '@/features/study/types'

/** One toast per newly unlocked achievement (Endpoints 8 and 12 `new_achievements`). */
export function notifyNewAchievements(list: Achievement[] | undefined) {
  if (!list?.length) return
  list.forEach((a) =>
    toast(`🏆 Achievement unlocked: ${a.title}`, {
      description: a.xp_reward > 0 ? `${a.description} · +${a.xp_reward} XP bonus` : a.description,
    })
  )
}
