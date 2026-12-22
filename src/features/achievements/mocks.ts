// src/features/achievements/mocks.ts
import type { AchievementItem, AchievementsResponse } from './types'

const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms))

// Locked achievements show progress; unlocked ones sit at current >= target.
// VITE_MOCK_ACHIEVEMENTS_STATE=empty returns a brand-new user (nothing unlocked, all at 0).
const SEED: Array<[string, string, string, number, number, number, string | null]> = [
  // id, title, description, xp, current, target, unlocked_at
  ['FIRST_LESSON', 'First Timer', 'Complete your first module', 50, 1, 1, '2026-10-02T09:14:00Z'],
  ['MODULES_10', 'Warming Up', 'Complete 10 modules', 100, 10, 10, '2026-11-09T18:30:00Z'],
  ['MODULES_50', 'Knowledge Builder', 'Complete 50 modules', 250, 23, 50, null],
  ['SESSIONS_1', 'Full Session', 'Finish every module in a session', 100, 1, 1, '2026-10-20T12:00:00Z'],
  ['SESSIONS_5', 'Course Crusher', 'Finish 5 sessions', 250, 3, 5, null],
  ['SESSIONS_20', 'Scholar', 'Finish 20 sessions', 500, 3, 20, null],
  ['QUIZZES_1', 'Quiz Rookie', 'Complete your first quiz', 50, 1, 1, '2026-10-03T10:00:00Z'],
  ['QUIZZES_10', 'Quiz Regular', 'Complete 10 quizzes', 150, 10, 10, '2026-11-15T16:45:00Z'],
  ['QUIZZES_50', 'Quiz Veteran', 'Complete 50 quizzes', 400, 21, 50, null],
  ['PERFECT_1', 'Flawless', 'Score 100% on a quiz', 100, 1, 1, '2026-10-21T08:20:00Z'],
  ['PERFECT_5', 'Perfectionist', 'Score 100% on 5 quizzes', 300, 2, 5, null],
  ['PERFECT_20', 'Untouchable', 'Score 100% on 20 quizzes', 800, 2, 20, null],
  ['STREAK_3', 'Warm Streak', 'Reach a 3 day streak', 50, 3, 3, '2026-10-05T07:00:00Z'],
  ['STREAK_7', 'Week Warrior', 'Reach a 7 day streak', 150, 7, 7, '2026-10-09T07:00:00Z'],
  ['STREAK_30', 'Monthly Master', 'Reach a 30 day streak', 500, 12, 30, null],
  ['STREAK_100', 'Unstoppable', 'Reach a 100 day streak', 1500, 12, 100, null],
  ['XP_1000', 'Rising Star', 'Earn 1,000 XP', 100, 1000, 1000, '2026-10-15T14:00:00Z'],
  ['XP_5000', 'XP Hunter', 'Earn 5,000 XP', 300, 3420, 5000, null],
  ['XP_25000', 'XP Legend', 'Earn 25,000 XP', 1000, 3420, 25000, null],
  ['CLUTCH_1', 'Crunch Time', 'Generate your first Clutch pack', 50, 1, 1, '2026-11-20T22:10:00Z'],
  ['CLUTCH_10', 'Last-Minute Legend', 'Generate 10 Clutch packs', 200, 1, 10, null],
  ['FIRST_PROMOTION', 'Moving Up', 'Get promoted to a higher league', 200, 0, 1, null],
  ['FIRST_TOP_THREE', 'On the Podium', 'Finish in the top three of a league group', 300, 0, 1, null],
]

export async function mockGetAchievements(): Promise<AchievementsResponse> {
  await delay()
  const empty = import.meta.env.VITE_MOCK_ACHIEVEMENTS_STATE === 'empty'
  const achievements: AchievementItem[] = SEED.map(([id, title, description, xp, current, target, at]) => ({
    id,
    title,
    description,
    icon: '', // blank like the starter catalogue, so the fallback icon is what gets exercised
    xp_reward: xp,
    unlocked: !empty && at !== null,
    unlocked_at: empty ? null : at,
    progress: { current: empty ? 0 : current, target },
  }))
  return { achievements }
}
