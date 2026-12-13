// src/features/leaderboard/components/LeaguePlayerCard.tsx
import { Clock, Trophy } from 'lucide-react'
import type { LeaderboardResponse } from '../types'
import { formatTimeLeft, getZone, xpBehindPromotion } from '../utils'

interface LeaguePlayerCardProps {
  data: LeaderboardResponse
  now: number
}

function zoneMessage(data: LeaderboardResponse): string {
  const zone = getZone(data.player.rank, data.promotion_cutoff, data.demotion_cutoff)
  if (zone === 'promotion') return "You're in the promotion zone. Hold your place to move up a league."
  if (zone === 'demotion') return "You're in the demotion zone. Earn XP to climb out before the week ends."
  const behind = xpBehindPromotion(data)
  if (behind != null && data.promotion_cutoff != null) {
    return behind === 0
      ? `You're level on XP with rank ${data.promotion_cutoff}, the last promotion spot.`
      : `${behind.toLocaleString()} XP behind rank ${data.promotion_cutoff}, the last promotion spot.`
  }
  return 'Keep earning XP to climb the board.'
}

export function LeaguePlayerCard({ data, now }: LeaguePlayerCardProps) {
  const timeLeft = formatTimeLeft(new Date(data.group.ends_at).getTime() - now)

  return (
    <section aria-label="Your league standing" className="rounded-2xl border border-border bg-background p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/15 text-accent">
            <Trophy size={22} aria-hidden />
          </span>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Your league</p>
            <h2 className="text-lg font-semibold leading-tight">{data.league.name} League</h2>
          </div>
        </div>

        <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
          <Clock size={12} aria-hidden />
          {timeLeft ? `Ends in ${timeLeft}` : 'Week ended'}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Rank</p>
          <p className="mt-1 text-3xl font-semibold tabular-nums">#{data.player.rank}</p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Weekly XP</p>
          <p className="mt-1 text-3xl font-semibold tabular-nums">{data.player.weekly_xp.toLocaleString()}</p>
        </div>
      </div>

      <p className="mt-4 rounded-xl bg-muted/60 px-4 py-3 text-sm text-muted-foreground">{zoneMessage(data)}</p>
    </section>
  )
}
