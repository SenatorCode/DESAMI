// src/features/study/StudyPage.tsx
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Heart } from 'lucide-react'
import { PageError, PageLoader } from '@/components/common/PageState'
import { useStudyData } from './hooks/useStudyData'
import { StudyModuleView } from './components/StudyModuleView'
import { describeStudyLoadError } from './loadError'
import { useStudyRuntimeStore } from '@/store/study'
import { useQueryClient } from '@tanstack/react-query'
import { isModuleCompleted } from './moduleStatus'
import type { ModuleStatus } from './types'
import { leagueKeys } from '@/features/leaderboard/hooks/useLeague'
import { achievementKeys } from '@/features/achievements/hooks/useAchievements'

function formatCountdown(ms: number) {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

/** Ticks once a second while `active`, so countdowns re-render. */
function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!active) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [active])
  return now
}

export function StudyPage() {
  const { sessionId } = useParams<{ sessionId: string }>()
  const { data, isLoading, isError, error, refetch } = useStudyData(sessionId!)
  const queryClient = useQueryClient()
  // null = "not chosen yet": resume at the first module the backend says isn't completed.
  const [moduleIndex, setModuleIndex] = useState<number | null>(null)
  const [completedIds, setCompletedIds] = useState<Set<number>>(new Set())
  const hearts = useStudyRuntimeStore((s) => s.hearts)
  const maxHearts = useStudyRuntimeStore((s) => s.maxHearts)
  const nextHeartAt = useStudyRuntimeStore((s) => s.nextHeartAt)
  const now = useNow(nextHeartAt != null)

  if (isLoading) {
    return <PageLoader />
  }

  if (isError || !data) {
    return (
      <PageError
        {...describeStudyLoadError(error)}
        onRetry={() => refetch()}
        action={
          <Link to="/sessions" className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium transition hover:bg-muted">
            All sessions
          </Link>
        }
      />
    )
  }

  const firstOpenIndex = data.modules.findIndex((m) => !isModuleCompleted(m))
  const activeIndex = moduleIndex ?? (firstOpenIndex === -1 ? 0 : firstOpenIndex)
  const currentModule = data.modules[activeIndex]
  const isLastModule = activeIndex === data.modules.length - 1
  const outOfHearts = hearts <= 0
  const totalModules = data.modules.length
  const isModuleDone = (m: { id: number; module_status?: ModuleStatus }) =>
    completedIds.has(m.id) || isModuleCompleted(m)
  const completedCount = data.modules.filter(isModuleDone).length
  const progressPercent = totalModules > 0 ? Math.round((completedCount / totalModules) * 100) : 0

  const handleModuleComplete = (moduleId: number) => {
    setCompletedIds((prev) => new Set(prev).add(moduleId))
    // Refresh anything that shows progress so it isn't stale (default staleTime is 30s).
    queryClient.invalidateQueries({ queryKey: ['study-data', sessionId] })
    queryClient.invalidateQueries({ queryKey: ['sessions'] })
    queryClient.invalidateQueries({ queryKey: ['user-profile'] })
    queryClient.invalidateQueries({ queryKey: leagueKeys.all }) // weekly XP / rank may have moved
    queryClient.invalidateQueries({ queryKey: achievementKeys.all }) // progress moved, or something unlocked
    // Always pin the index. Otherwise the refetch below changes `firstOpenIndex` and would
    // yank the user off the "Module complete!" screen (e.g. back to module 1 after the last one).
    setModuleIndex(isLastModule ? activeIndex : activeIndex + 1)
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        to={`/session/${sessionId}`}
        className="mb-6 inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-sm text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft size={14} /> Exit study
      </Link>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{data.subject_name}</p>
          <h1 className="text-2xl font-semibold">{currentModule.title}</h1>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5">
          <Heart size={16} className="fill-clutch text-clutch" />
          <span className="text-sm font-medium">
            {hearts}/{maxHearts}
          </span>
        </div>
      </div>

        <div className="mb-8">
        <div className="mb-1.5 flex items-center justify-between text-xs text-muted-foreground">
          <span>Session progress</span>
          <span>
            {completedCount}/{totalModules} modules · {progressPercent}%
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Session progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPercent}
          className="flex items-center gap-1"
        >
          {data.modules.map((m) => (
            <div
              key={m.id}
              className={`h-2 flex-1 rounded-full transition-colors ${isModuleDone(m) ? 'bg-success' : 'bg-muted'}`}
            />
          ))}
        </div>
      </div>

      {outOfHearts ? (
        <div className="rounded-2xl border border-clutch/40 bg-clutch/10 p-8 text-center">
          <p className="font-semibold text-clutch">Out of hearts</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Wait for your hearts to regenerate, or upgrade to keep going.
          </p>
          {nextHeartAt != null && nextHeartAt > now && (
            <p className="mt-2 text-sm font-medium">Next heart in {formatCountdown(nextHeartAt - now)}</p>
          )}
        </div>
      ) : (
        <StudyModuleView
          key={currentModule.id}
          sessionId={sessionId!}
          module={currentModule}
          onModuleComplete={() => handleModuleComplete(currentModule.id)}
        />
      )}
    </main>
  )
}