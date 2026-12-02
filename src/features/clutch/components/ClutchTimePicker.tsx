// src/features/clutch/components/ClutchTimePicker.tsx
import { useState, type FormEvent } from 'react'
import { Timer, Zap } from 'lucide-react'
import { DEFAULT_MINUTES, MAX_MINUTES, MIN_MINUTES, MINUTE_PRESETS, isValidMinutes } from '../utils'

interface ClutchTimePickerProps {
  initialMinutes?: number
  onStart: (minutes: number) => void
}

export function ClutchTimePicker({ initialMinutes = DEFAULT_MINUTES, onStart }: ClutchTimePickerProps) {
  const [preset, setPreset] = useState<number>(initialMinutes)
  const [custom, setCustom] = useState('')

  const usingCustom = custom.trim() !== ''
  const minutes = usingCustom ? Number(custom) : preset
  const valid = isValidMinutes(minutes)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (valid) onStart(minutes)
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto flex max-w-md flex-col gap-6 py-6">
      <div className="text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-clutch/10 text-clutch">
          <Zap size={26} aria-hidden />
        </div>
        <h1 className="mt-4 text-2xl font-semibold">How much time do you have?</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          We'll build a revision plan that fits, with the highest-yield material first.
        </p>
      </div>

      <div role="radiogroup" aria-label="Minutes available" className="grid grid-cols-3 gap-3">
        {MINUTE_PRESETS.map((value) => {
          const selected = !usingCustom && preset === value
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => {
                setPreset(value)
                setCustom('')
              }}
              className={`rounded-xl border px-3 py-3.5 text-sm font-semibold transition active:scale-[0.98] ${
                selected ? 'border-clutch bg-clutch/10 text-clutch' : 'border-border bg-card hover:bg-muted'
              }`}
            >
              {value} min
            </button>
          )
        })}
        <label
          className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-sm transition focus-within:border-clutch ${
            usingCustom ? 'border-clutch bg-clutch/10' : 'border-border bg-card'
          }`}
        >
          <Timer size={14} className="shrink-0 text-muted-foreground" aria-hidden />
          <input
            type="number"
            inputMode="numeric"
            min={MIN_MINUTES}
            max={MAX_MINUTES}
            placeholder="Other"
            aria-label="Custom minutes"
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            className="w-full min-w-0 bg-transparent text-center font-semibold outline-none placeholder:font-normal placeholder:text-muted-foreground"
          />
        </label>
      </div>

      {usingCustom && !valid && (
        <p role="alert" className="-mt-3 text-center text-sm text-destructive">
          Enter a whole number between {MIN_MINUTES} and {MAX_MINUTES} minutes.
        </p>
      )}

      <button
        type="submit"
        disabled={!valid}
        className="flex h-12 items-center justify-center gap-2 rounded-xl bg-clutch font-medium text-clutch-foreground transition hover:opacity-90 active:scale-[0.98] disabled:opacity-50"
      >
        <Zap size={16} aria-hidden /> Build my {valid ? `${minutes}-minute ` : ''}plan
      </button>
    </form>
  )
}
