import { create } from 'zustand'
import Taro from '@tarojs/taro'
import { request, setToken, clearToken, getToken } from '@/utils/api'
import type { User } from '@/types'

const USER_CACHE_KEY = 'current_user'

interface UserStore {
  user: User | null
  openid: string | null
  loading: boolean
  login: () => Promise<boolean>
  logout: () => void
  updateProfile: (data: Partial<Pick<User, 'nickName' | 'avatarUrl'>>) => Promise<void>
  loadFromCache: () => void
}

export const useUserStore = create<UserStore>((set, get) => ({
  user: null,
  openid: null,
  loading: false,

  loadFromCache() {
    try {
      const cached = Taro.getStorageSync(USER_CACHE_KEY)
      if (cached) {
        set({ user: cached, openid: cached._openid })
      }
    } catch {}
  },

  async login() {
    // 已有缓存用户和有效 token，直接复用
    if (get().user && getToken()) return true
    set({ loading: true })
    try {
      const { code } = await Taro.login()

      let nickName = '习惯达人'
      let avatarUrl = ''
      try {
        const profileRes = await Taro.getUserProfile({ desc: '用于显示你的头像和昵称' })
        nickName = profileRes.userInfo.nickName
        avatarUrl = profileRes.userInfo.avatarUrl
      } catch {
        // 用户拒绝授权，使用默认值
      }

      const result = await request<{ token: string; user: User }>('POST', '/api/auth/login', {
        code,
        nickName,
        avatarUrl,
      })

      if (!result) {
        set({ loading: false })
        return false
      }

      setToken(result.token)
      Taro.setStorageSync(USER_CACHE_KEY, result.user)
      set({ user: result.user, openid: result.user._openid, loading: false })
      return true
    } catch (e) {
      console.error('[UserStore] login error', e)
      set({ loading: false })
      return false
    }
  },

  logout() {
    clearToken()
    Taro.removeStorageSync(USER_CACHE_KEY)
    set({ user: null, openid: null })
  },

  async updateProfile(data) {
    const result = await request<User>('PATCH', '/api/users/me', data)
    if (!result) return
    Taro.setStorageSync(USER_CACHE_KEY, result)
    set({ user: result })
  },
}))
