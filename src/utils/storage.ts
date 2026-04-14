import Taro from '@tarojs/taro'
import type { Habit, CheckIn } from '@/types'

const KEYS = {
  HABITS: 'habits',
  CHECKINS: 'checkins',
} as const

export const storage = {
  getHabits(): Habit[] {
    try {
      return Taro.getStorageSync(KEYS.HABITS) || []
    } catch {
      return []
    }
  },

  saveHabits(habits: Habit[]): void {
    Taro.setStorageSync(KEYS.HABITS, habits)
  },

  getCheckIns(): CheckIn[] {
    try {
      return Taro.getStorageSync(KEYS.CHECKINS) || []
    } catch {
      return []
    }
  },

  saveCheckIns(checkIns: CheckIn[]): void {
    Taro.setStorageSync(KEYS.CHECKINS, checkIns)
  },

  clearAll(): void {
    Taro.clearStorageSync()
  },
}
