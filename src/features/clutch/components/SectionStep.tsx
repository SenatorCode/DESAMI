// src/features/clutch/components/SectionStep.tsx
import { Brain } from 'lucide-react'
import type { ClutchKeySection } from '../types'

export function SectionStep({ section }: { section: ClutchKeySection }) {
  return (
    <div>
      <div className="mb-4 flex items-start justify-between gap-3">
        <h2 className="text-xl font-semibold leading-snug">{section.title}</h2>
        <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
          ~{section.est_minutes} min
        </span>
      </div>

      <ol className="flex flex-col gap-3">
        {section.points.map((point, i) => (
          <li key={point.id} className="rounded-2xl border border-border bg-muted/40 p-4">
            <div className="flex gap-3">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-clutch/10 text-xs font-semibold text-clutch">
                {i + 1}
              </span>
              <p className="leading-relaxed">{point.text}</p>
            </div>

            {point.hook && (
              <div className="mt-3 flex gap-2.5 rounded-xl border border-primary/30 bg-primary/5 p-3">
                <Brain size={16} className="mt-0.5 shrink-0 text-primary" aria-hidden />
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-primary">
                    Memory hook · {point.hook.kind.replace(/_/g, ' ')}
                  </span>
                  <p className="mt-0.5 text-sm">{point.hook.text}</p>
                </div>
              </div>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}
