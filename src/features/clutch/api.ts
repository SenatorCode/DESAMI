// src/features/clutch/api.ts
import { api } from '@/lib/axios'
import { MalformedResponseError } from '@/lib/apiError'
import { normalizeStatus } from '@/lib/status'
import type {
  ClutchFlashcard,
  ClutchKeySection,
  ClutchLightningQuestion,
  ClutchPlan,
  ClutchResponse,
  ClutchTrap,
} from './types'
import * as mocks from './mocks'

// Same flag the Study and Quiz mocks use.
const USE_MOCKS = import.meta.env.VITE_USE_MOCK_STUDY === 'true'

interface RawClutchResponse {
  session_id: string
  status: string
  progress?: number
  message?: string
  session_name?: string
  plan?: ClutchPlan
  key_sections?: ClutchKeySection[]
  traps?: ClutchTrap[]
  flashcards?: ClutchFlashcard[]
  lightning?: ClutchLightningQuestion[]
}

const byOrder = <T extends { order: number }>(a: T, b: T) => a.order - b.order

function toClutch(raw: RawClutchResponse): ClutchResponse {
  const status = normalizeStatus(raw.status)

  if (status !== 'completed') {
    return { session_id: raw.session_id, status, progress: raw.progress, message: raw.message }
  }

  if (!raw.plan || !Array.isArray(raw.plan.steps) || !Array.isArray(raw.key_sections)) {
    console.error('[clutch] Completed response is missing plan or key_sections. Got:', raw)
    throw new MalformedResponseError('Your Clutch pack came back incomplete. Please try again.')
  }

  return {
    session_id: raw.session_id,
    status: 'completed',
    session_name: raw.session_name ?? 'Your session',
    plan: raw.plan,
    key_sections: [...raw.key_sections]
      .sort(byOrder)
      .map((s) => ({ ...s, points: [...(s.points ?? [])].sort(byOrder) })),
    traps: raw.traps ?? [],
    flashcards: [...(raw.flashcards ?? [])].sort(byOrder),
    lightning: raw.lightning ?? [],
  }
}

/**
 * Endpoint 13. The FIRST call for a session starts generation; later calls return the status
 * (queued / processing) or the finished content. The plan is recomputed by the backend on every
 * request from `minutes`, so changing the time budget means calling this again.
 */
export async function getClutch(sessionId: string, minutes: number): Promise<ClutchResponse> {
  if (USE_MOCKS) return mocks.mockGetClutch(sessionId, minutes)
  const { data } = await api.get<RawClutchResponse>(`/api/session/${sessionId}/clutch/`, {
    params: { minutes },
  })
  return toClutch(data)
}
