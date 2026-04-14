import { create } from 'zustand'
import { storage } from '@/utils/storage'
import { uuid } from '@/utils/uuid'
import { today } from '@/utils/date'
import { calcStats } from '@/utils/streak'
import { request } from '@/utils/api'
import { useUserStore } from '@/store/userStore'
import type { CheckIn, HabitStats } from '@/types'

interface CheckInStore {
  checkIns: CheckIn[]
  load: () => Promise<void>
  isCheckedToday: (habitId: string) => boolean
  checkIn: (habitId: string) => Promise<void>
  undoCheckIn: (habitId: string) => Promise<void>
  getStatsForHabit: (habitId: string, createdAt: string) => HabitStats
  getTodayCompletionRate: (habitIds: string[]) => number
}

export const useCheckInStore = create<CheckInStore>((set, get) => ({
  checkIns: [],

  async load() {
    set({ checkIns: storage.getCheckIns() })

    const { openid } = useUserStore.getState()
    if (!openid) return

    const since = new Date()
    since.setDate(since.getDate() - 90)
    const sinceStr = since.toISOString().slice(0, 10)

    const data = await request<CheckIn[]>('GET', `/api/checkins?since=${sinceStr}`)
    if (data) {
      storage.saveCheckIns(data)
      set({ checkIns: data })
    }
  },

  isCheckedToday(habitId) {
    const t = today()
    return get().checkIns.some((c) => c.habitId === habitId && c.date === t)
  },

  async checkIn(habitId) {
    if (get().isCheckedToday(habitId)) return
    const localRecord: CheckIn = {
      id: uuid(),
      habitId,
      date: today(),
      createdAt: new Date().toISOString(),
    }

    const result = await request<CheckIn>('POST', '/api/checkins', {
      habitId,
      date: localRecord.date,
    })
    const saved = result ?? localRecord

    const checkIns = [...get().checkIns, saved]
    storage.saveCheckIns(checkIns)
    set({ checkIns })
  },

  async undoCheckIn(habitId) {
    const t = today()
    const target = get().checkIns.find((c) => c.habitId === habitId && c.date === t)
    if (!target) return

    const checkIns = get().checkIns.filter((c) => c.id !== target.id)
    storage.saveCheckIns(checkIns)
    set({ checkIns })

    request('DELETE', `/api/checkins/${target.id}`)  // 乐观更新，后台同步
  },

  getStatsForHabit(habitId, createdAt) {
    const dates = get().checkIns.filter((c) => c.habitId === habitId).map((c) => c.date)
    const stats = calcStats(habitId, dates)
    const startDate = new Date(createdAt)
    startDate.setHours(0, 0, 0, 0)
    const now = new Date()
    now.setHours(0, 0, 0, 0)
    const totalDaysSinceCreated = Math.max(
      1,
      Math.round((now.getTime() - startDate.getTime()) / 86400000) + 1
    )
    stats.completionRate = stats.totalDays / totalDaysSinceCreated
    return stats
  },

  getTodayCompletionRate(habitIds) {
    if (habitIds.length === 0) return 0
    const checked = habitIds.filter((id) => get().isCheckedToday(id)).length
    return checked / habitIds.length
  },
}))
