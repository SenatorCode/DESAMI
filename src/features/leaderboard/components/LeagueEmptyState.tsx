// src/features/leaderboard/components/LeagueEmptyState.tsx
import { Link } from 'react-router-dom'
import { Trophy } from 'lucide-react'

/** Shown for 403 LEAGUE_NOT_ASSIGNED: the user hasn't completed a lesson yet this week. */
export function LeagueEmptyState() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-6 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-full bg-accent/15 text-accent">
        <Trophy size={26} aria-hidden />
      </span>
      <h2 className="text-lg font-semibold">You're not in a league yet</h2>
      <p className="max-w-sm text-sm text-muted-foreground">
        Complete at least one lesson this week and you'll be placed in a league to compete with other students.
      </p>
      <div className="mt-2 flex items-center gap-3">
        <Link
          to="/sessions"
          className="rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 active:scale-[0.98]"
        >
          Continue studying
        </Link>
        <Link
          to="/study/upload"
          className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium transition hover:bg-muted"
        >
          New session
        </Link>
      </div>
    </div>
  )
}
