import { create } from 'zustand'
import { storage } from '@/utils/storage'
import { uuid } from '@/utils/uuid'
import { request } from '@/utils/api'
import { useUserStore } from '@/store/userStore'
import type { Habit } from '@/types'

interface HabitStore {
  habits: Habit[]
  load: () => Promise<void>
  addHabit: (data: Omit<Habit, 'id' | 'createdAt'>) => Promise<Habit>
  updateHabit: (id: string, data: Partial<Omit<Habit, 'id' | 'createdAt'>>) => Promise<void>
  archiveHabit: (id: string) => Promise<void>
  deleteHabit: (id: string) => Promise<void>
  activeHabits: () => Habit[]
}

export const useHabitStore = create<HabitStore>((set, get) => ({
  habits: [],

  async load() {
    // 先从本地加载，保证立即可用
    set({ habits: storage.getHabits() })

    const { openid } = useUserStore.getState()
    if (!openid) return

    const data = await request<Habit[]>('GET', '/api/habits')
    if (data) {
      storage.saveHabits(data)
      set({ habits: data })
    }
  },

  async addHabit(data) {
    const result = await request<Habit>('POST', '/api/habits', data)
    // 若请求失败，本地生成临时记录
    const habit = result ?? { ...data, id: uuid(), createdAt: new Date().toISOString() }
    const habits = [...get().habits, habit]
    storage.saveHabits(habits)
    set({ habits })
    return habit
  },

  async updateHabit(id, data) {
    const habits = get().habits.map((h) => (h.id === id ? { ...h, ...data } : h))
    storage.saveHabits(habits)
    set({ habits })
    request('PATCH', `/api/habits/${id}`, data)  // 乐观更新，后台同步
  },

  async archiveHabit(id) {
    const archivedAt = new Date().toISOString()
    const habits = get().habits.map((h) => (h.id === id ? { ...h, archivedAt } : h))
    storage.saveHabits(habits)
    set({ habits })
    request('PATCH', `/api/habits/${id}`, { archivedAt })
  },

  async deleteHabit(id) {
    const habits = get().habits.filter((h) => h.id !== id)
    storage.saveHabits(habits)
    set({ habits })
    request('DELETE', `/api/habits/${id}`)
  },

  activeHabits() {
    return get().habits.filter((h) => !h.archivedAt)
  },
}))
