import { create } from 'zustand'
import { request } from '@/utils/api'
import { useUserStore } from '@/store/userStore'
import type { Encouragement } from '@/types'

interface EncouragementStore {
  received: Encouragement[]
  unreadCount: number
  loadReceived: () => Promise<void>
  markAllRead: () => Promise<void>
  sendEncouragement: (params: {
    toOpenid: string
    habitId: string
    habitName: string
    date: string
    emoji: string
    text?: string
  }) => Promise<boolean>
}

export const useEncouragementStore = create<EncouragementStore>((set, get) => ({
  received: [],
  unreadCount: 0,

  async loadReceived() {
    const { openid } = useUserStore.getState()
    if (!openid) return

    const data = await request<Encouragement[]>('GET', '/api/encouragements')
    if (!data) return

    set({
      received: data,
      unreadCount: data.filter((e) => !e.read).length,
    })
  },

  async markAllRead() {
    await request('PATCH', '/api/encouragements/read')
    set({ unreadCount: 0, received: get().received.map((e) => ({ ...e, read: true })) })
  },

  async sendEncouragement(params) {
    const result = await request<{ success: boolean }>('POST', '/api/encouragements', params)
    return result?.success ?? false
  },
}))
