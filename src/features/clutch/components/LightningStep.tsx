// src/features/clutch/components/LightningStep.tsx
import { useEffect, useState } from 'react'
import { CheckCircle2, Clock, RotateCcw, XCircle } from 'lucide-react'
import type { ClutchLightningQuestion } from '../types'

const FALLBACK_SECONDS = 10

export interface LightningScore {
  correct: number
  total: number
}

interface LightningCardProps {
  question: ClutchLightningQuestion
  position: number
  total: number
  isLast: boolean
  onNext: (wasCorrect: boolean) => void
}

/**
 * One statement with its own countdown (`seconds` from the backend). The deadline is a timestamp
 * rather than a decremented counter, so the clock can't drift if the tab is throttled.
 * Remounted per question via `key`, which resets all of this state.
 */
function LightningCard({ question, position, total, isLast, onNext }: LightningCardProps) {
  const seconds = question.seconds > 0 ? question.seconds : FALLBACK_SECONDS
  const [deadline] = useState(() => Date.now() + seconds * 1000)
  const [now, setNow] = useState(() => Date.now())
  const [answer, setAnswer] = useState<boolean | null>(null)

  const remainingMs = Math.max(0, deadline - now)
  const timedOut = answer === null && remainingMs === 0
  const resolved = answer !== null || timedOut
  const wasCorrect = answer !== null && answer === question.is_true

  useEffect(() => {
    if (resolved) return
    const id = setInterval(() => setNow(Date.now()), 200)
    return () => clearInterval(id)
  }, [resolved])

  const secondsLeft = Math.ceil(remainingMs / 1000)
  const percentLeft = Math.min(100, (remainingMs / (seconds * 1000)) * 100)
  const urgent = !resolved && secondsLeft <= 3

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          Statement {position} of {total}
        </span>
        <span
          role="timer"
          aria-label={`${secondsLeft} seconds left`}
          className={`flex items-center gap-1.5 rounded-full px-3 py-1 font-medium tabular-nums ${
            urgent ? 'bg-destructive/10 text-destructive' : 'bg-muted text-muted-foreground'
          }`}
        >
          <Clock size={14} aria-hidden /> {secondsLeft}s
        </span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden>
        <div
          className={`h-full rounded-full transition-[width] duration-200 ease-linear ${urgent ? 'bg-destructive' : 'bg-clutch'}`}
          style={{ width: `${percentLeft}%` }}
        />
      </div>

      <p className="text-xl font-semibold leading-snug">{question.statement}</p>

      <div className="grid grid-cols-2 gap-3" role="group" aria-label="True or false">
        {[true, false].map((value) => {
          const isPicked = answer === value
          const isRight = question.is_true === value
          let style = 'border-border bg-card hover:bg-muted'
          if (resolved) {
            if (isRight) style = 'border-success bg-success/10'
            else if (isPicked) style = 'border-destructive bg-destructive/10'
            else style = 'border-border bg-card opacity-60'
          }
          return (
            <button
              key={String(value)}
              onClick={() => setAnswer(value)}
              disabled={resolved}
              className={`rounded-xl border p-4 text-base font-semibold transition active:scale-[0.98] ${style}`}
            >
              {value ? 'True' : 'False'}
            </button>
          )
        })}
      </div>

      <div role="status" aria-live="polite">
        {resolved && (
          <div
            className={`rounded-xl border p-4 text-sm ${
              wasCorrect ? 'border-success/40 bg-success/5' : 'border-destructive/40 bg-destructive/5'
            }`}
          >
            <p className={`flex items-center gap-1.5 font-semibold ${wasCorrect ? 'text-success' : 'text-destructive'}`}>
              {wasCorrect ? <CheckCircle2 size={16} aria-hidden /> : <XCircle size={16} aria-hidden />}
              {wasCorrect
                ? 'Correct!'
                : timedOut
                  ? `Time's up. It's ${question.is_true ? 'true' : 'false'}.`
                  : `Not quite. It's ${question.is_true ? 'true' : 'false'}.`}
            </p>
            <p className="mt-2 text-muted-foreground">{question.explanation}</p>
          </div>
        )}
      </div>

      {resolved && (
        <button
          onClick={() => onNext(wasCorrect)}
          autoFocus
          className="rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground transition hover:opacity-90 active:scale-[0.98]"
        >
          {isLast ? 'See score' : 'Next statement'}
        </button>
      )}
    </div>
  )
}

interface LightningStepProps {
  questions: ClutchLightningQuestion[]
  /** Called when the round finishes. Answers are never sent to the backend (SRS FR-CLU-05). */
  onComplete: (score: LightningScore) => void
}

export function LightningStep({ questions, onComplete }: LightningStepProps) {
  const [index, setIndex] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [finished, setFinished] = useState(false)
  const total = questions.length

  const handleNext = (wasCorrect: boolean) => {
    const nextCorrect = correct + (wasCorrect ? 1 : 0)
    setCorrect(nextCorrect)
    if (index === total - 1) {
      setFinished(true)
      onComplete({ correct: nextCorrect, total })
    } else {
      setIndex(index + 1)
    }
  }

  const playAgain = () => {
    setIndex(0)
    setCorrect(0)
    setFinished(false)
  }

  if (finished) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-muted/40 p-8 text-center">
        <p className="text-sm text-muted-foreground">Lightning round complete</p>
        <p className="text-4xl font-bold">
          {correct}/{total}
        </p>
        <button
          onClick={playAgain}
          className="mt-2 flex items-center gap-1.5 rounded-lg border border-border px-4 py-2.5 text-sm font-medium transition hover:bg-muted"
        >
          <RotateCcw size={14} /> Play again
        </button>
      </div>
    )
  }

  return (
    <div>
      <h2 className="mb-1 text-xl font-semibold">Lightning round</h2>
      <p className="mb-5 text-sm text-muted-foreground">True or false, against the clock.</p>
      <LightningCard
        key={questions[index].id}
        question={questions[index]}
        position={index + 1}
        total={total}
        isLast={index === total - 1}
        onNext={handleNext}
      />
    </div>
  )
}
