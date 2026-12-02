// src/features/clutch/utils.ts
import type { ClutchPlanStep, ClutchReady, ClutchTrap } from './types'

export const DEFAULT_MINUTES = 30 // v2.8: "If minutes is omitted, it defaults to 30"
export const MINUTE_PRESETS = [15, 30, 45, 60, 90] as const

// ⚠️ Frontend-only bounds. The docs define a default (30) but no min/max for `minutes`.
// Confirm with the backend dev and adjust.
export const MIN_MINUTES = 5
export const MAX_MINUTES = 240

export function isValidMinutes(value: number): boolean {
  return Number.isInteger(value) && value >= MIN_MINUTES && value <= MAX_MINUTES
}

/** Ids of the sections the plan actually includes (the `ref_id` of every `section` step). */
function plannedSectionIds(content: ClutchReady): Set<number> {
  const ids = new Set<number>()
  for (const step of content.plan.steps) {
    if (step.type === 'section' && step.ref_id != null) ids.add(step.ref_id)
  }
  return ids
}

/**
 * v2.8 §4.5 step 5: "The frontend shows only the traps whose section_id matches the
 * ref_id of a section step in the plan."
 */
export function trapsForPlan(content: ClutchReady): ClutchTrap[] {
  const ids = plannedSectionIds(content)
  return content.traps.filter((t) => ids.has(t.section_id))
}

/** Plan steps in order, minus any the response has no content for (never render an empty step). */
export function getVisibleSteps(content: ClutchReady): ClutchPlanStep[] {
  return [...content.plan.steps]
    .sort((a, b) => a.step - b.step)
    .filter((step) => {
      switch (step.type) {
        case 'section':
          return content.key_sections.some((s) => s.id === step.ref_id)
        case 'traps':
          return trapsForPlan(content).length > 0
        case 'flashcards':
          return content.flashcards.length > 0
        case 'lightning':
          return content.lightning.length > 0
        default:
          return false // a step type this client doesn't know about
      }
    })
}

export function describeStep(step: ClutchPlanStep, content: ClutchReady): { title: string; detail: string } {
  switch (step.type) {
    case 'section': {
      const section = content.key_sections.find((s) => s.id === step.ref_id)
      return { title: section?.title ?? 'Key section', detail: `${section?.points.length ?? 0} key points` }
    }
    case 'traps':
      return { title: 'Exam traps', detail: `${trapsForPlan(content).length} common mistakes` }
    case 'flashcards':
      return { title: 'Flashcards', detail: `${content.flashcards.length} cards` }
    case 'lightning':
      return { title: 'Lightning round', detail: `${content.lightning.length} true/false statements` }
    default:
      return { title: 'Step', detail: '' }
  }
}
