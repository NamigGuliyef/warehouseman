import { QuizAttempt } from "@/types"
import {
  getXpSystemConfig,
  type XpAchievementRule,
  type XpLevelRule,
} from "@/services/adminPanelService"

export const PASSING_SCORE = 80
export const XP_PER_CORRECT = 50
export const PASSING_BONUS_XP = 200

export interface XpLevelInfo {
  levelTitle: string
  minXp: number
  targetXp: number
  xpPercent: number
}

export function calculateAchievementBonusXp(
  baseXp: number,
  customAchievements?: XpAchievementRule[],
  customLevels?: XpLevelRule[]
): number {
  const safeXp = Math.max(0, baseXp)
  const list =
    Array.isArray(customAchievements) && customAchievements.length > 0
      ? customAchievements
      : getXpSystemConfig().achievements
  const rawLevels =
    Array.isArray(customLevels) && customLevels.length > 0
      ? customLevels
      : getXpSystemConfig().levels
  const activeLevels = rawLevels
    .filter((l) => l.active !== false)
    .sort((a, b) => Number(a.minXp) - Number(b.minXp))

  const getRequiredTargetXpForAchievement = (reqXp: number): number => {
    if (activeLevels.length === 0) return reqXp
    let matchedTarget = Number(activeLevels[0].targetXp) || reqXp
    for (const lvl of activeLevels) {
      if (reqXp >= Number(lvl.minXp) && reqXp <= Number(lvl.targetXp)) {
        matchedTarget = Number(lvl.targetXp)
        break
      }
      if (reqXp > Number(lvl.targetXp)) {
        matchedTarget = Number(lvl.targetXp)
      }
    }
    return Math.max(reqXp, matchedTarget)
  }

  return list
    .filter((a) => {
      if (a.active === false) return false
      const reqXp = Number(a.requiredXp || 0)
      const unlockThreshold = getRequiredTargetXpForAchievement(reqXp)
      return safeXp >= unlockThreshold
    })
    .reduce((sum, a) => sum + Math.max(0, Number(a.bonusXp || 0)), 0)
}

export function getXpProgressInfo(
  xpPoints: number,
  customLevels?: XpLevelRule[]
): XpLevelInfo {
  const safeXp = Math.max(0, xpPoints)
  const rawLevels =
    Array.isArray(customLevels) && customLevels.length > 0
      ? customLevels
      : getXpSystemConfig().levels
  const activeLevels = rawLevels
    .filter((l) => l.active !== false)
    .sort((a, b) => Number(a.minXp) - Number(b.minXp))

  let matched = activeLevels[0] || {
    title: "Namizəd",
    minXp: 0,
    targetXp: 1000,
  }

  for (const lvl of activeLevels) {
    if (safeXp >= Number(lvl.minXp)) {
      matched = lvl
    }
  }

  const minXp = Math.max(0, Number(matched.minXp) || 0)
  const targetXp = Math.max(1, Number(matched.targetXp) || 1000)
  const xpPercent = Math.min(100, Math.round((safeXp / targetXp) * 100))
  return { levelTitle: matched.title, minXp, targetXp, xpPercent }
}

export function getQuizTotalXp(quiz: {
  questions?: { xpPoints?: number; isActive?: boolean }[]
}): number {
  const cfg = getXpSystemConfig()
  const defaultXp = cfg.defaultQuestionXp || XP_PER_CORRECT
  return (quiz.questions || []).reduce(
    (sum, q) => sum + (q.isActive === false ? 0 : Number(q.xpPoints ?? defaultXp)),
    0
  )
}

export function calculateAttemptXp(
  score: number,
  _percentage?: number,
  earnedXp?: number
): number {
  if (typeof earnedXp === "number" && !Number.isNaN(earnedXp)) {
    return Math.max(0, earnedXp)
  }
  const cfg = getXpSystemConfig()
  return Math.max(0, score) * (cfg.defaultQuestionXp || XP_PER_CORRECT)
}

export function calculateTotalUserXp(attempts: QuizAttempt[]): number {
  return attempts.reduce(
    (sum, att) => sum + calculateAttemptXp(att.score, att.percentage, att.earnedXp),
    0
  )
}
