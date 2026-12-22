// src/features/achievements/AchievementsPage.tsx
import { Trophy } from 'lucide-react'
import { PageError, PageLoader } from '@/components/common/PageState'
import { parseApiError } from '@/lib/apiError'
import { useAchievements } from './hooks/useAchievements'
import { summarize } from './utils'
import { AchievementCard } from './components/AchievementCard'

export function AchievementsPage() {
  const { data, isPending, isError, error, refetch } = useAchievements()

  if (isPending) return <PageLoader label="Loading achievements…" />

  if (isError || !data) {
    const parsed = parseApiError(error)
    return (
      <PageError
        title={parsed.isNetworkError ? "Can't reach the server" : 'Could not load achievements'}
        message={parsed.message}
        onRetry={() => refetch()}
      />
    )
  }

  const { achievements } = data
  const { total, unlockedCount, xpEarned } = summarize(achievements)
  const overall = total > 0 ? Math.round((unlockedCount / total) * 100) : 0

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold">Achievements</h1>
      <p className="mt-1 text-muted-foreground">Unlock them by studying, taking quizzes and climbing leagues.</p>

      <div className="mt-6 flex items-center gap-4 rounded-2xl border border-border bg-background p-5">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-accent/20 text-accent">
          <Trophy size={22} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-sm font-semibold">
              {unlockedCount} of {total} unlocked
            </p>
            <p className="text-xs text-muted-foreground">{xpEarned.toLocaleString()} bonus XP earned</p>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-accent" style={{ width: `${overall}%` }} />
          </div>
        </div>
      </div>

      {total === 0 ? (
        <p className="mt-6 rounded-2xl border border-border bg-background p-6 text-center text-sm text-muted-foreground">
          No achievements are available yet.
        </p>
      ) : (
        <ul aria-label="Achievements" className="mt-6 grid gap-3 sm:grid-cols-2">
          {achievements.map((item) => (
            <AchievementCard key={item.id} item={item} />
          ))}
        </ul>
      )}
    </div>
  )
}
