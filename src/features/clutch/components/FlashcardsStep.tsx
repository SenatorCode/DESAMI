// src/features/clutch/components/FlashcardsStep.tsx
import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { ClutchFlashcard } from '../types'

/** Owns the "revealed" state so it resets automatically when the card changes (via `key`). */
function FlashcardFace({ card }: { card: ClutchFlashcard }) {
  const [revealed, setRevealed] = useState(false)

  return (
    <button
      onClick={() => setRevealed((r) => !r)}
      aria-pressed={revealed}
      className={`flex min-h-56 w-full flex-col items-center justify-center gap-3 rounded-2xl border p-6 text-center transition active:scale-[0.99] ${
        revealed ? 'border-success/40 bg-success/5' : 'border-border bg-muted/40 hover:bg-muted/60'
      }`}
    >
      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {revealed ? 'Answer' : 'Question'}
      </span>
      <span className="text-lg font-medium leading-snug">{revealed ? card.answer : card.question}</span>
      <span className="text-xs text-muted-foreground">{revealed ? 'Tap to see the question' : 'Tap to reveal the answer'}</span>
    </button>
  )
}

export function FlashcardsStep({ flashcards }: { flashcards: ClutchFlashcard[] }) {
  const [index, setIndex] = useState(0)
  const total = flashcards.length
  const card = flashcards[index]

  return (
    <div>
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="text-xl font-semibold">Flashcards</h2>
        <span className="text-sm text-muted-foreground">
          {index + 1} of {total}
        </span>
      </div>

      <FlashcardFace key={card.id} card={card} />

      <div className="mt-4 flex items-center justify-between">
        <button
          onClick={() => setIndex((i) => i - 1)}
          disabled={index === 0}
          className="flex items-center gap-1.5 rounded-lg border border-border px-4 py-2.5 text-sm font-medium transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowLeft size={14} /> Previous card
        </button>
        <button
          onClick={() => setIndex((i) => i + 1)}
          disabled={index === total - 1}
          className="flex items-center gap-1.5 rounded-lg border border-border px-4 py-2.5 text-sm font-medium transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next card <ArrowRight size={14} />
        </button>
      </div>
    </div>
  )
}
