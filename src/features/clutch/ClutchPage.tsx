// src/features/clutch/ClutchPage.tsx
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Zap } from 'lucide-react'
import { PageError, PageLoader } from '@/components/common/PageState'
import { useClutch } from './hooks/useClutch'
import { describeClutchError } from './clutchError'
import { ClutchTimePicker } from './components/ClutchTimePicker'
import { ClutchRunner } from './components/ClutchRunner'

export function ClutchPage() {
  const { sessionId } = useParams<{ sessionId: string }>()
  if (!sessionId) return <PageError title="Missing session" message="Open Clutch Mode from your session page." />
  return <ClutchScreen sessionId={sessionId} />
}

function ClutchScreen({ sessionId }: { sessionId: string }) {
  // null until the student picks how many minutes they have (v2.8 §4.5 step 1).
  const [minutes, setMinutes] = useState<number | null>(null)
  const { data, isPending, isError, error, refetch } = useClutch(sessionId, minutes)

  const exit = (
    <Link to={`/session/${sessionId}`} className="text-sm text-muted-foreground underline">
      Back to session
    </Link>
  )

  let body
  if (minutes === null) {
    body = <ClutchTimePicker onStart={setMinutes} />
  } else if (isPending) {
    body = <PageLoader label="Preparing your Clutch pack…" />
  } else if (isError || !data) {
    const { title, message } = describeClutchError(error)
    body = <PageError title={title} message={message} onRetry={() => refetch()} action={exit} />
  } else if (data.status === 'failed') {
    body = (
      <PageError
        title="We couldn't build your Clutch pack"
        message="Generation failed. Please try again."
        onRetry={() => refetch()}
        action={exit}
      />
    )
  } else if (data.status === 'completed') {
    body = (
      <ClutchRunner
        key={`${data.session_id}-${minutes}`}
        sessionId={sessionId}
        content={data}
        minutes={minutes}
        onChangeTime={() => setMinutes(null)}
      />
    )
  } else {
    // queued | processing
    const progress = data.progress ?? 0
    body = (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center" role="status">
        <h1 className="text-lg font-semibold">Building your Clutch pack…</h1>
        <p className="text-sm text-muted-foreground">
          {data.message ?? 'Picking the high-yield material, memory hooks and exam traps.'}
        </p>
        <div className="h-2 w-64 overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-clutch transition-all" style={{ width: `${Math.max(progress, 5)}%` }} />
        </div>
      </div>
    )
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6">
      <div className="mb-6 flex items-center justify-between">
        <Link
          to={`/session/${sessionId}`}
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft size={16} /> Exit Clutch
        </Link>
        <span className="flex items-center gap-1.5 rounded-full bg-clutch/10 px-3 py-1 text-xs font-semibold text-clutch">
          <Zap size={12} aria-hidden /> Clutch Mode
        </span>
      </div>
      {body}
    </main>
  )
}
