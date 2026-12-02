// src/features/clutch/components/TrapsStep.tsx
import { CheckCircle2, XCircle } from 'lucide-react'
import type { ClutchKeySection, ClutchTrap } from '../types'

interface TrapsStepProps {
  /** Already filtered to the sections in the plan (see trapsForPlan). */
  traps: ClutchTrap[]
  sections: ClutchKeySection[]
}

export function TrapsStep({ traps, sections }: TrapsStepProps) {
  // Group by section, in section order, so each trap sits under the topic it belongs to.
  const groups = sections
    .map((section) => ({ section, traps: traps.filter((t) => t.section_id === section.id) }))
    .filter((g) => g.traps.length > 0)

  return (
    <div>
      <h2 className="text-xl font-semibold">Exam traps</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Mistakes that look right under pressure. Read the wrong version, then lock in the right one.
      </p>

      <div className="mt-5 flex flex-col gap-6">
        {groups.map(({ section, traps: sectionTraps }) => (
          <section key={section.id} aria-label={section.title}>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {section.title}
            </h3>
            <ul className="flex flex-col gap-3">
              {sectionTraps.map((trap) => (
                <li key={trap.id} className="overflow-hidden rounded-2xl border border-border">
                  <div className="flex gap-2.5 bg-destructive/5 p-4">
                    <XCircle size={18} className="mt-0.5 shrink-0 text-destructive" aria-hidden />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-destructive">Wrong</p>
                      <p className="mt-0.5 text-sm">{trap.wrong}</p>
                    </div>
                  </div>
                  <div className="flex gap-2.5 bg-success/5 p-4">
                    <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-success" aria-hidden />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-success">Right</p>
                      <p className="mt-0.5 text-sm">{trap.right}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
