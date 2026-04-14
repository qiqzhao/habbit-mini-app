import { create } from 'zustand'
import { request } from '@/utils/api'
import { useUserStore } from '@/store/userStore'
import type { Friendship } from '@/types'

interface FriendStore {
  friends: Friendship[]
  pendingReceived: Friendship[]
  pendingSent: Friendship[]
  loading: boolean
  loadFriends: () => Promise<void>
  addFriend: (toOpenid: string) => Promise<{ success: boolean; error?: string }>
  respondFriend: (friendshipId: string, action: 'accept' | 'decline') => Promise<void>
  deleteFriend: (friendshipId: string) => Promise<void>
}

export const useFriendStore = create<FriendStore>((set, get) => ({
  friends: [],
  pendingReceived: [],
  pendingSent: [],
  loading: false,

  async loadFriends() {
    const { openid } = useUserStore.getState()
    if (!openid) return
    set({ loading: true })

    const data = await request<Friendship[]>('GET', '/api/friends')
    if (!data) { set({ loading: false }); return }

    set({
      friends: data.filter((f) => f.status === 'accepted'),
      pendingReceived: data.filter((f) => f.status === 'pending' && f.toId === openid),
      pendingSent: data.filter((f) => f.status === 'pending' && f.fromId === openid),
      loading: false,
    })
  },

  async addFriend(toOpenid) {
    const result = await request<{ success: boolean; error?: string }>(
      'POST', '/api/friends/request', { toOpenid }
    )
    if (result?.success) get().loadFriends()
    return result ?? { success: false, error: 'network_error' }
  },

  async respondFriend(friendshipId, action) {
    await request('POST', '/api/friends/respond', { friendshipId, action })
    get().loadFriends()
  },

  async deleteFriend(friendshipId) {
    await request('DELETE', `/api/friends/${friendshipId}`)
    set({ friends: get().friends.filter((f) => f._id !== friendshipId) })
  },
}))
