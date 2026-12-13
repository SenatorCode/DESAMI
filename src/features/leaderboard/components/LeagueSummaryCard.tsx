// src/features/leaderboard/components/LeagueSummaryCard.tsx
import { Link } from 'react-router-dom'
import { ChevronRight, Trophy } from 'lucide-react'
import { useCurrentLeague } from '../hooks/useLeague'
import { isLeagueNotAssigned } from '../leagueError'

const CARD =
  'flex items-center gap-3 rounded-2xl border border-border bg-background p-4 transition hover:bg-muted/50'

/**
 * Dashboard teaser built on Endpoint 15. It must never break the dashboard, so any failure
 * other than "not in a league yet" simply renders nothing.
 */
export function LeagueSummaryCard() {
  const { data, isPending, isError, error } = useCurrentLeague()

  if (isPending) {
    return <div className="h-[74px] animate-pulse rounded-2xl border border-border bg-muted/50" aria-hidden />
  }

  if (isError || !data) {
    if (!isLeagueNotAssigned(error)) return null
    return (
      <Link to="/leaderboard" className={CARD}>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent">
          <Trophy size={18} aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold">Join a league</span>
          <span className="block text-xs text-muted-foreground">Complete a lesson this week to get placed.</span>
        </span>
        <ChevronRight size={16} className="shrink-0 text-muted-foreground" aria-hidden />
      </Link>
    )
  }

  return (
    <Link to="/leaderboard" className={CARD}>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent">
        <Trophy size={18} aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{data.league.name} League</span>
        <span className="block text-xs text-muted-foreground">
          Rank #{data.player.rank} · {data.player.weekly_xp.toLocaleString()} XP this week
        </span>
      </span>
      <ChevronRight size={16} className="shrink-0 text-muted-foreground" aria-hidden />
    </Link>
  )
}
