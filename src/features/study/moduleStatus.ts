// src/features/study/moduleStatus.ts
import type { StudyModule } from './types'

/**
 * v2.8 Endpoint 7 returns `module_status` on every module (read from
 * StudyModules.status). Once a module is completed the backend never moves it
 * back, so this is safe to treat as the source of truth when a session reopens.
 */
export function isModuleCompleted(module: Pick<StudyModule, 'module_status'>): boolean {
  return module.module_status === 'completed'
}
