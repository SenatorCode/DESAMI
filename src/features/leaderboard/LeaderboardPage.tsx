// src/features/leaderboard/LeaderboardPage.tsx
import { Fragment } from 'react'
import { PageError, PageLoader } from '@/components/common/PageState'
import { useLeaderboard, useNow } from './hooks/useLeague'
import { describeLeagueError, isLeagueNotAssigned } from './leagueError'
import { getZone, isPlayerEntry, playerIsListed } from './utils'
import { LeaguePlayerCard } from './components/LeaguePlayerCard'
import { LeaderboardRow } from './components/LeaderboardRow'
import { LeagueEmptyState } from './components/LeagueEmptyState'

function ZoneDivider({ label, tone }: { label: string; tone: 'success' | 'destructive' }) {
  return (
    <li
      role="presentation"
      className={`flex items-center gap-3 px-1 py-1 text-[11px] font-semibold uppercase tracking-wide ${
        tone === 'success' ? 'text-success' : 'text-destructive'
      }`}
    >
      <span className="h-px flex-1 border-t border-dashed border-current opacity-50" />
      {label}
      <span className="h-px flex-1 border-t border-dashed border-current opacity-50" />
    </li>
  )
}

export function LeaderboardPage() {
  const { data, isPending, isError, error, refetch } = useLeaderboard()
  const now = useNow()

  if (isPending) return <PageLoader label="Loading your league…" />

  if (isError || !data) {
    if (isLeagueNotAssigned(error)) return <LeagueEmptyState />
    const { title, message } = describeLeagueError(error)
    return <PageError title={title} message={message} onRetry={() => refetch()} />
  }

  const { promotion_cutoff, demotion_cutoff, player, leaderboard } = data
  const zones = leaderboard.map((e) => getZone(e.rank, promotion_cutoff, demotion_cutoff))
  const listed = playerIsListed(data)

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-semibold">Leaderboard</h1>
      <p className="mt-1 text-muted-foreground">Ranked by XP earned this week. Updates as you and others study.</p>

      <div className="mt-6">
        <LeaguePlayerCard data={data} now={now} />
      </div>

      <div className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground" aria-hidden>
        {promotion_cutoff != null && promotion_cutoff > 0 && (
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-success" /> Top {promotion_cutoff} move up
          </span>
        )}
        {demotion_cutoff != null && demotion_cutoff > 0 && (
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-destructive" /> Rank {demotion_cutoff} and below move down
          </span>
        )}
      </div>

      {leaderboard.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-border bg-background p-6 text-center text-sm text-muted-foreground">
          No one else is in your group yet.
        </p>
      ) : (
        <ol aria-label="League leaderboard" className="mt-3 flex flex-col gap-2">
          {leaderboard.map((entry, i) => {
            const zone = zones[i]
            const prev = i > 0 ? zones[i - 1] : null
            return (
              <Fragment key={`${entry.rank}-${entry.username}`}>
                {prev === 'promotion' && zone !== 'promotion' && <ZoneDivider label="Promotion line" tone="success" />}
                {zone === 'demotion' && prev !== null && prev !== 'demotion' && (
                  <ZoneDivider label="Demotion zone" tone="destructive" />
                )}
                <LeaderboardRow
                  rank={entry.rank}
                  username={entry.username}
                  weeklyXp={entry.weekly_xp}
                  zone={zone}
                  isYou={isPlayerEntry(entry, player)}
                />
              </Fragment>
            )
          })}

          {/* If the backend trims the list and the player isn't in it, still show where they stand. */}
          {!listed && (
            <>
              <li role="presentation" className="py-1 text-center text-muted-foreground" aria-hidden>
                ⋮
              </li>
              <LeaderboardRow
                rank={player.rank}
                username="You"
                weeklyXp={player.weekly_xp}
                zone={getZone(player.rank, promotion_cutoff, demotion_cutoff)}
                isYou
              />
            </>
          )}
        </ol>
      )}
    </div>
  )
}
