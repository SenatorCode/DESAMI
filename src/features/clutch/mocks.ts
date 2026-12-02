// src/features/clutch/mocks.ts
// Local fixture data so Clutch Mode can be exercised without a live backend (VITE_USE_MOCK_STUDY=true).
// The plan is built with the same rules as v2.8 §4.5 step 4, so changing `minutes` changes the plan.
// This validates screen flow only, not the real API contract.
import type {
  ClutchFlashcard,
  ClutchKeySection,
  ClutchLightningQuestion,
  ClutchPlanStep,
  ClutchResponse,
  ClutchTrap,
} from './types'

const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))

const SECTIONS: ClutchKeySection[] = [
  {
    id: 1, order: 1, title: 'ATP Cycle & Cellular Respiration', est_minutes: 8,
    points: [
      { id: 11, order: 1, text: 'Glycolysis breaks down glucose into pyruvate in the cytoplasm.',
        hook: { kind: 'mnemonic', text: 'Glyco-LYSIS: the sugar gets lysed in the cyto-spa.' } },
      { id: 12, order: 2, text: 'ATP serves as the primary energy currency of the cell.', hook: null },
    ],
  },
  {
    id: 2, order: 2, title: 'Protein Pipeline', est_minutes: 7,
    points: [
      { id: 21, order: 1, text: 'Transcription converts DNA code into messenger RNA in the nucleus.', hook: null },
      { id: 22, order: 2, text: 'Ribosomes translate mRNA sequences into polypeptide chains.',
        hook: { kind: 'analogy', text: 'The nucleus is the head office, mRNA is the memo, the ribosome is the factory floor.' } },
    ],
  },
  {
    id: 3, order: 3, title: 'Cell Membrane', est_minutes: 6,
    points: [
      { id: 31, order: 1, text: 'The membrane is selectively permeable: it controls what enters and leaves.', hook: null },
    ],
  },
]

const TRAPS: ClutchTrap[] = [
  { id: 31, section_id: 1, wrong: 'ATP is stored in cells for long-term energy.',
    right: 'ATP is used within seconds; glycogen and fat store energy long-term.' },
  { id: 32, section_id: 2, wrong: 'Ribosomes make mRNA.',
    right: 'Ribosomes translate mRNA into protein; transcription makes mRNA.' },
  { id: 33, section_id: 3, wrong: 'The membrane lets everything pass freely.',
    right: 'It is selectively permeable, so some substances are blocked.' },
]

const FLASHCARDS: ClutchFlashcard[] = [
  { id: 41, order: 1, question: 'What is the primary function of ATP?', answer: 'To store and transfer chemical energy within cells.' },
  { id: 42, order: 2, question: 'Where does glycolysis occur?', answer: 'In the cytoplasm of the cell.' },
  { id: 43, order: 3, question: 'What does transcription produce?', answer: 'Messenger RNA (mRNA), in the nucleus.' },
  { id: 44, order: 4, question: 'What do ribosomes do?', answer: 'Translate mRNA into polypeptide chains (protein).' },
]

const LIGHTNING: ClutchLightningQuestion[] = [
  { id: 51, statement: 'Ribosomes make mRNA.', is_true: false, seconds: 8,
    explanation: 'Ribosomes translate mRNA into protein; transcription makes mRNA.' },
  { id: 52, statement: 'Glycolysis happens in the cytoplasm.', is_true: true, seconds: 6,
    explanation: 'Glycolysis splits glucose into pyruvate in the cytoplasm.' },
  { id: 53, statement: 'ATP is the cell’s long-term energy store.', is_true: false, seconds: 10,
    explanation: 'ATP is used within seconds; fat and glycogen store energy long-term.' },
]

function buildPlan(minutes: number) {
  const steps: ClutchPlanStep[] = []
  const included: ClutchKeySection[] = []
  let used = 0
  // Sections are added in order until the time budget is used.
  for (const section of SECTIONS) {
    if (included.length > 0 && used + section.est_minutes > minutes) break
    included.push(section)
    used += section.est_minutes
    steps.push({ step: steps.length + 1, type: 'section', ref_id: section.id, minutes: section.est_minutes })
  }
  const includedIds = new Set(included.map((s) => s.id))
  const trapCount = TRAPS.filter((t) => includedIds.has(t.section_id)).length
  const trapMinutes = Math.ceil((trapCount * 30) / 60) // 30 s per trap, rounded up
  const flashMinutes = Math.ceil((FLASHCARDS.length * 20) / 60) // 20 s per flashcard
  const lightningMinutes = Math.ceil(LIGHTNING.reduce((sum, q) => sum + q.seconds, 0) / 60)
  steps.push({ step: steps.length + 1, type: 'traps', ref_id: null, minutes: trapMinutes })
  steps.push({ step: steps.length + 1, type: 'flashcards', ref_id: null, minutes: flashMinutes })
  steps.push({ step: steps.length + 1, type: 'lightning', ref_id: null, minutes: lightningMinutes })
  return {
    minutes_available: minutes,
    total_minutes: steps.reduce((sum, s) => sum + s.minutes, 0),
    steps,
  }
}

const startedAt = new Map<string, number>()

export async function mockGetClutch(sessionId: string, minutes: number): Promise<ClutchResponse> {
  await delay()
  // First call starts "generation" (like the real endpoint); later calls with a different
  // `minutes` return the finished content straight away.
  if (!startedAt.has(sessionId)) startedAt.set(sessionId, Date.now())
  const elapsed = Date.now() - (startedAt.get(sessionId) as number)

  if (elapsed < 1500) {
    return { session_id: sessionId, status: 'queued', message: 'Clutch generation started' }
  }
  if (elapsed < 4500) {
    return { session_id: sessionId, status: 'processing', progress: Math.round(((elapsed - 1500) / 3000) * 90) }
  }
  return {
    session_id: sessionId,
    status: 'completed',
    session_name: 'Biology',
    plan: buildPlan(minutes),
    key_sections: SECTIONS,
    traps: TRAPS,
    flashcards: FLASHCARDS,
    lightning: LIGHTNING,
  }
}
