import { formatDate, parseDate, today } from './date'
import type { HabitStats } from '@/types'

/**
 * 根据已打卡日期集合，计算统计数据
 */
export function calcStats(habitId: string, checkedDates: string[]): HabitStats {
  const sorted = [...checkedDates].sort()
  const dateSet = new Set(sorted)

  // 当前连续天数（从今天往前数）
  let currentStreak = 0
  const t = today()
  let cursor = new Date(parseDate(t))
  while (true) {
    const key = formatDate(cursor)
    if (dateSet.has(key)) {
      currentStreak++
      cursor.setDate(cursor.getDate() - 1)
    } else {
      break
    }
  }

  // 最长连续天数
  let longestStreak = 0
  let tempStreak = 0
  let prev: Date | null = null
  for (const ds of sorted) {
    const d = parseDate(ds)
    if (prev === null) {
      tempStreak = 1
    } else {
      const diff = (d.getTime() - prev.getTime()) / 86400000
      if (diff === 1) {
        tempStreak++
      } else {
        tempStreak = 1
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak)
    prev = d
  }

  return {
    habitId,
    totalDays: sorted.length,
    currentStreak,
    longestStreak,
    completionRate: 0, // 由调用方根据创建时间计算
    checkedDates: sorted,
  }
}
