// src/features/clutch/components/ClutchRunner.tsx
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Layers, ShieldAlert, Zap } from 'lucide-react'
import type { ClutchPlanStep, ClutchReady } from '../types'
import { describeStep, getVisibleSteps, trapsForPlan } from '../utils'
import { SectionStep } from './SectionStep'
import { TrapsStep } from './TrapsStep'
import { FlashcardsStep } from './FlashcardsStep'
import { LightningStep, type LightningScore } from './LightningStep'

interface ClutchRunnerProps {
  sessionId: string
  content: ClutchReady
  minutes: number
  onChangeTime: () => void
}

const STEP_ICONS = {
  section: BookOpen,
  traps: ShieldAlert,
  flashcards: Layers,
  lightning: Zap,
} as const

const OVERVIEW = -1

export function ClutchRunner({ sessionId, content, minutes, onChangeTime }: ClutchRunnerProps) {
  const steps = useMemo(() => getVisibleSteps(content), [content])
  const traps = useMemo(() => trapsForPlan(content), [content])
  // OVERVIEW (-1) = plan screen, 0..n-1 = a step, n = finished.
  const [position, setPosition] = useState(OVERVIEW)
  const [lightningScore, setLightningScore] = useState<LightningScore | null>(null)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [position])

  const total = steps.length
  const finished = position >= total

  if (total === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-16 text-center">
        <p className="font-semibold">Nothing to revise yet</p>
        <p className="max-w-sm text-sm text-muted-foreground">
          This plan has no content for {minutes} minutes. Try a different amount of time.
        </p>
        <button
          onClick={onChangeTime}
          className="mt-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
        >
          Change time
        </button>
      </div>
    )
  }

  // ---------- Plan overview ----------
  if (position === OVERVIEW) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <p className="text-sm text-muted-foreground">{content.session_name}</p>
          <h1 className="mt-1 text-2xl font-semibold">Your {content.plan.minutes_available}-minute plan</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            About {content.plan.total_minutes} min of work, in the order that matters most.
          </p>
        </div>

        <ol className="flex flex-col gap-3">
          {steps.map((step, i) => {
            const Icon = STEP_ICONS[step.type]
            const { title, detail } = describeStep(step, content)
            return (
              <li key={step.step} className="flex items-center gap-4 rounded-2xl border border-border bg-background px-4 py-3.5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-clutch/10 text-clutch">
                  <Icon size={18} aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">
                    <span className="mr-2 text-muted-foreground">{i + 1}.</span>
                    {title}
                  </p>
                  <p className="text-xs text-muted-foreground">{detail}</p>
                </div>
                <span className="shrink-0 text-sm font-medium text-muted-foreground">{step.minutes} min</span>
              </li>
            )
          })}
        </ol>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            onClick={() => setPosition(0)}
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-clutch sm:flex-1 font-medium text-clutch-foreground transition hover:opacity-90 active:scale-[0.98]"
          >
            Start revising <ArrowRight size={16} aria-hidden />
          </button>
          <button
            onClick={onChangeTime}
            className="h-12 rounded-xl border border-border px-5 text-sm font-medium transition hover:bg-muted"
          >
            Change time
          </button>
        </div>
      </div>
    )
  }

  // ---------- Finished ----------
  if (finished) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-success/40 bg-success/10 p-8 text-center">
        <CheckCircle2 className="text-success" size={36} aria-hidden />
        <h1 className="text-xl font-semibold">You're ready</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          You worked through {total} {total === 1 ? 'step' : 'steps'} of your {minutes}-minute plan.
          {lightningScore && ` Lightning round: ${lightningScore.correct}/${lightningScore.total}.`}
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Link
            to={`/session/${sessionId}`}
            className="rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
          >
            Back to session
          </Link>
          <button
            onClick={() => setPosition(OVERVIEW)}
            className="rounded-xl border border-border px-5 py-2.5 text-sm font-medium transition hover:bg-muted"
          >
            Review the plan
          </button>
          <button
            onClick={onChangeTime}
            className="rounded-xl border border-border px-5 py-2.5 text-sm font-medium transition hover:bg-muted"
          >
            Change time
          </button>
        </div>
      </div>
    )
  }

  // ---------- A step ----------
  const step = steps[position]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div
          role="progressbar"
          aria-label="Plan progress"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={position + 1}
          aria-valuetext={`Step ${position + 1} of ${total}`}
          className="flex gap-1.5"
        >
          {steps.map((s, i) => (
            <div
              key={s.step}
              className={`h-1.5 flex-1 rounded-full ${i < position ? 'bg-success' : i === position ? 'bg-clutch' : 'bg-muted'}`}
            />
          ))}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          Step {position + 1} of {total} · ~{step.minutes} min
        </p>
      </div>

      <StepBody
        key={step.step}
        step={step}
        content={content}
        traps={traps}
        onLightningComplete={setLightningScore}
      />

      <div className="flex items-center justify-between gap-3 border-t border-border pt-5">
        <button
          onClick={() => setPosition(position - 1)}
          className="flex items-center gap-1.5 rounded-xl border border-border px-4 py-2.5 text-sm font-medium transition hover:bg-muted"
        >
          <ArrowLeft size={14} aria-hidden /> {position === 0 ? 'Plan' : 'Back'}
        </button>
        <button
          onClick={() => setPosition(position + 1)}
          className="flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 active:scale-[0.98]"
        >
          {position === total - 1 ? 'Finish' : 'Next'} <ArrowRight size={14} aria-hidden />
        </button>
      </div>
    </div>
  )
}

interface StepBodyProps {
  step: ClutchPlanStep
  content: ClutchReady
  traps: ClutchReady['traps']
  onLightningComplete: (score: LightningScore) => void
}

function StepBody({ step, content, traps, onLightningComplete }: StepBodyProps) {
  switch (step.type) {
    case 'section': {
      const section = content.key_sections.find((s) => s.id === step.ref_id)
      return section ? <SectionStep section={section} /> : null
    }
    case 'traps':
      return <TrapsStep traps={traps} sections={content.key_sections} />
    case 'flashcards':
      return <FlashcardsStep flashcards={content.flashcards} />
    case 'lightning':
      return <LightningStep questions={content.lightning} onComplete={onLightningComplete} />
    default:
      return null
  }
}
