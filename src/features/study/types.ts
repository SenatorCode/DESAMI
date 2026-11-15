import type { JobStatus } from '@/lib/status'

export type SessionStatus = JobStatus

export interface Session {
  session_id: string
  status: SessionStatus
  progress?: number
  message?: string
}

// GET api/session/ (Endpoint 5). Note: the list uses `upload_status`, while the
// single-session poll (Endpoint 6) uses `status`.
export interface SessionListItem {
  session_id: string
  name?: string
  status: SessionStatus        // was upload_status
  progress?: number
  visited_last?: string
}

export interface StudyOption {
  option_text: string
}

export interface StudyQuizQuestion {
  question_id: number
  question: string
  options: StudyOption[]
  answer: string
  /**
   * NOT in the v2.6 spec. If the backend adds it, the correction loop uses it to
   * fetch the hobby analogy directly; until then the student picks the chunk.
   */
  chunk_id?: number
}

export interface StudyChunk {
  id: number
  text: string
}

// v2.6: StudyQuestion belongs to a module, so `quiz` is a sibling of `chunks`.
export interface StudyModule {
  id: number
  title: string
  chunks: StudyChunk[]
  quiz?: StudyQuizQuestion[]
  /**
   * In the StudyModules table (v2.8) but NOT yet returned by Endpoint 7. If the
   * backend adds it, completed modules persist across visits; until then the
   * progress bar relies on modules completed in the current visit.
   */
  status?: 'not completed' | 'in_progress' | 'completed'
}
export interface StudyData {
  session_id: string
  subject_name: string
  modules: StudyModule[]
}

export interface HobbyAnalogy {
  id: number
  text: string
}

export interface ExplainResponse {
  text: string
}

export interface LoseHeartResponse {
  hearts_remaining: number
  max_hearts: number
  can_continue: boolean
}

export interface SaveProgressPayload {
  module_id: number
  status: 'completed'
  total_correct_score: number
}

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
}

export interface SaveProgressResponse {
  status: string
  xp_gained: number
  new_achievements: Achievement[]
}