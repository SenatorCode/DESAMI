// src/features/achievements/components/UnlockedAchievements.tsx
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import type { ProfileAchievement } from '@/features/profile/types'
import { AchievementIcon } from './AchievementIcon'

const MAX_SHOWN = 4

/** Dashboard panel from Endpoint 3 `achievements` (unlocked only, newest first per the spec). */
export function UnlockedAchievements({ achievements }: { achievements: ProfileAchievement[] }) {
  const shown = achievements.slice(0, MAX_SHOWN)

  return (
    <div className="rounded-2xl border border-border bg-background p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold">
          Achievements{' '}
          <span className="ml-1 text-xs font-normal text-muted-foreground">{achievements.length} unlocked</span>
        </h2>
        <Link to="/achievements" className="flex items-center gap-0.5 text-xs font-medium text-primary hover:underline">
          View all <ChevronRight size={12} aria-hidden />
        </Link>
      </div>

      {shown.length === 0 ? (
        <p className="text-sm text-muted-foreground">Complete a module to unlock your first one.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {shown.map((a) => (
            <li key={a.id} className="flex items-center gap-3">
              <AchievementIcon icon={a.icon} title={a.title} unlocked size="sm" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{a.title}</p>
                <p className="truncate text-xs text-muted-foreground">{a.description}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
