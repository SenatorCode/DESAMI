// src/features/leaderboard/components/LeaderboardRow.tsx
import { ArrowDown, ArrowUp } from 'lucide-react'
import type { LeagueZone } from '../types'

interface LeaderboardRowProps {
  rank: number
  username: string
  weeklyXp: number
  zone: LeagueZone
  isYou: boolean
}

const RANK_BADGE: Record<number, string> = {
  1: 'bg-accent text-accent-foreground',
  2: 'bg-muted-foreground/25 text-foreground',
  3: 'bg-clutch/20 text-foreground',
}

export function LeaderboardRow({ rank, username, weeklyXp, zone, isYou }: LeaderboardRowProps) {
  const zoneBorder =
    zone === 'promotion' ? 'border-l-success' : zone === 'demotion' ? 'border-l-destructive' : 'border-l-transparent'

  return (
    <li
      aria-current={isYou ? 'true' : undefined}
      className={`flex items-center gap-3 rounded-xl border border-l-4 px-3 py-3 ${zoneBorder} ${
        isYou ? 'border-primary/40 border-l-primary bg-primary/10' : 'border-border bg-background'
      }`}
    >
      <span
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-semibold tabular-nums ${
          RANK_BADGE[rank] ?? 'bg-muted text-muted-foreground'
        }`}
      >
        {rank}
      </span>

      <span className="min-w-0 flex-1 truncate font-medium">
        {username}
        {isYou && (
          <span className="ml-2 rounded-full bg-primary px-2 py-0.5 align-middle text-[10px] font-semibold uppercase tracking-wide text-primary-foreground">
            You
          </span>
        )}
      </span>

      {zone === 'promotion' && (
        <span className="flex shrink-0 items-center text-success">
          <ArrowUp size={16} aria-hidden />
          <span className="sr-only">Promotion zone</span>
        </span>
      )}
      {zone === 'demotion' && (
        <span className="flex shrink-0 items-center text-destructive">
          <ArrowDown size={16} aria-hidden />
          <span className="sr-only">Demotion zone</span>
        </span>
      )}

      <span className="shrink-0 text-right text-sm font-semibold tabular-nums">
        {weeklyXp.toLocaleString()} <span className="font-normal text-muted-foreground">XP</span>
      </span>
    </li>
  )
}
