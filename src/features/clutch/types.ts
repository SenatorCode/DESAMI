// src/features/clutch/types.ts
// Shapes follow DESAMI Architecture v2.8, Endpoint 13 (GET api/session/{id}/clutch/) and Section 4.5.
import type { JobStatus } from '@/lib/status'

export type ClutchStepType = 'section' | 'traps' | 'flashcards' | 'lightning'

export interface ClutchPlanStep {
  step: number
  type: ClutchStepType
  /** For `section` steps: the id of that section in `key_sections`. null for traps/flashcards/lightning. */
  ref_id: number | null
  minutes: number
}

export interface ClutchPlan {
  minutes_available: number
  total_minutes: number
  steps: ClutchPlanStep[]
}

export interface ClutchHook {
  /** e.g. "mnemonic" */
  kind: string
  text: string
}

export interface ClutchPoint {
  id: number
  order: number
  text: string
  hook: ClutchHook | null
}

export interface ClutchKeySection {
  id: number
  order: number
  title: string
  est_minutes: number
  points: ClutchPoint[]
}

export interface ClutchTrap {
  id: number
  /** Traps belong to a section and have no direct Clutch foreign key. */
  section_id: number
  wrong: string
  right: string
}

export interface ClutchFlashcard {
  id: number
  order: number
  question: string
  answer: string
}

export interface ClutchLightningQuestion {
  id: number
  statement: string
  is_true: boolean
  /** Drives the countdown. */
  seconds: number
  explanation: string
}

/** queued / processing / failed: no content yet. */
export interface ClutchPending {
  session_id: string
  status: Exclude<JobStatus, 'completed'>
  progress?: number
  message?: string
}

export interface ClutchReady {
  session_id: string
  status: 'completed'
  session_name: string
  plan: ClutchPlan
  key_sections: ClutchKeySection[]
  traps: ClutchTrap[]
  flashcards: ClutchFlashcard[]
  lightning: ClutchLightningQuestion[]
}

export type ClutchResponse = ClutchPending | ClutchReady
