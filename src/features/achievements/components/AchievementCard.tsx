// src/features/achievements/components/AchievementCard.tsx
import type { AchievementItem } from '../types'
import { displayProgress, formatUnlockedDate, progressPercent } from '../utils'
import { AchievementIcon } from './AchievementIcon'

export function AchievementCard({ item }: { item: AchievementItem }) {
  const percent = progressPercent(item.progress)
  const date = formatUnlockedDate(item.unlocked_at)

  return (
    <li
      className={`flex gap-4 rounded-2xl border p-4 ${
        item.unlocked ? 'border-accent/40 bg-background' : 'border-border bg-background'
      }`}
      data-unlocked={item.unlocked}
    >
      <AchievementIcon icon={item.icon} title={item.title} unlocked={item.unlocked} />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className={`text-sm font-semibold ${item.unlocked ? '' : 'text-foreground/80'}`}>{item.title}</h3>
          <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
            +{item.xp_reward.toLocaleString()} XP
          </span>
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">{item.description}</p>

        {item.unlocked ? (
          <p className="mt-2 text-xs font-medium text-success">{date ? `Unlocked ${date}` : 'Unlocked'}</p>
        ) : (
          <div className="mt-2">
            <div
              className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-label={`${item.title} progress`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
            >
              <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">{displayProgress(item.progress)}</p>
          </div>
        )}
      </div>
    </li>
  )
}
