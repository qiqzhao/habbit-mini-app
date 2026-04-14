export interface Habit {
  id: string
  name: string
  description?: string
  icon: string        // emoji
  color: string       // hex color
  frequency: 'daily'
  targetDays: number  // 0 = 永久
  createdAt: string   // ISO string
  archivedAt?: string
}

export interface CheckIn {
  id: string
  habitId: string
  date: string        // 'YYYY-MM-DD'
  createdAt: string
}

export interface HabitStats {
  habitId: string
  totalDays: number
  currentStreak: number
  longestStreak: number
  completionRate: number  // 0-1
  checkedDates: string[]  // 'YYYY-MM-DD'[]
}

// ── Phase 2：云开发相关类型 ──────────────────────────

export interface User {
  _id: string
  _openid: string
  nickName: string
  avatarUrl: string
  createdAt: string
  lastLoginAt?: string
}

export interface Friendship {
  _id: string
  fromId: string   // openid
  toId: string     // openid
  status: 'pending' | 'accepted' | 'declined'
  createdAt: string
  respondedAt?: string
  // 客户端补全的对方用户信息
  otherUser?: User
}

export interface Encouragement {
  _id: string
  fromId: string
  fromNickName: string
  fromAvatarUrl: string
  toId: string
  habitId: string
  habitName: string
  date: string        // 'YYYY-MM-DD'
  emoji: string
  text?: string
  createdAt: string
  read: boolean
}

export interface FriendDayData {
  user: User
  habits: (Habit & { _id: string })[]
  checkins: (CheckIn & { _id: string })[]
}
