import { useEffect, useState } from 'react'
import { View, Text, Image, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useFriendStore } from '@/store/friendStore'
import { useEncouragementStore } from '@/store/encouragementStore'
import { request } from '@/utils/api'
import { today } from '@/utils/date'
import type { FriendDayData } from '@/types'
import styles from './index.module.scss'

const EMOJIS = ['👍', '🔥', '💪', '🎉', '⚡', '🌟']

export default function FriendFeed() {
  const { friends, loadFriends } = useFriendStore()
  const { sendEncouragement } = useEncouragementStore()
  const [feedData, setFeedData] = useState<FriendDayData[]>([])
  const [loading, setLoading] = useState(false)
  const [encouragedMap, setEncouragedMap] = useState<Record<string, boolean>>({})

  const todayStr = today()

  useEffect(() => {
    loadFriends()
  }, [])

  useEffect(() => {
    if (friends.length > 0) loadFeed()
  }, [friends.length])

  Taro.useDidShow(() => {
    loadFriends()
  })

  const loadFeed = async () => {
    setLoading(true)
    const results: FriendDayData[] = []

    for (const f of friends) {
      if (!f.otherUser) continue
      const res = await request<{ success: boolean } & FriendDayData>(
        'GET', `/api/friends/feed?friendOpenid=${f.otherUser._openid}&date=${todayStr}`
      )
      if (res?.success) {
        results.push({ user: res.user, habits: res.habits, checkins: res.checkins })
      }
    }

    setFeedData(results)
    setLoading(false)
  }

  const handleEncourage = (fd: FriendDayData, habitId: string, habitName: string) => {
    const key = `${fd.user._openid}_${habitId}`
    if (encouragedMap[key]) {
      Taro.showToast({ title: '今天已鼓励过啦', icon: 'none' })
      return
    }

    Taro.showActionSheet({
      itemList: EMOJIS,
      success: async (res) => {
        const emoji = EMOJIS[res.tapIndex]
        const ok = await sendEncouragement({
          toOpenid: fd.user._openid,
          habitId,
          habitName,
          date: todayStr,
          emoji,
        })
        if (ok) {
          setEncouragedMap((m) => ({ ...m, [key]: true }))
          Taro.showToast({ title: `已发送 ${emoji}`, icon: 'none' })
        } else {
          Taro.showToast({ title: '发送失败', icon: 'none' })
        }
      },
    })
  }

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <View>
          <Text className={styles.title}>好友动态</Text>
          <Text className={styles.dateText}>{todayStr}</Text>
        </View>
        <View className={styles.manageBtn} onClick={() => Taro.navigateTo({ url: '/pages/friends/index/index' })}>
          <Text className={styles.manageBtnText}>管理好友</Text>
        </View>
      </View>

      <ScrollView scrollY className={styles.scroll} onRefresherRefresh={loadFeed} refresherEnabled refresherTriggered={loading}>
        <View className={styles.scrollInner}>
          {loading && feedData.length === 0 ? (
            <View className={styles.loadingWrap}>
              <Text className={styles.loadingText}>加载中...</Text>
            </View>
          ) : feedData.length === 0 ? (
            <View className={styles.empty}>
              <Text className={styles.emptyIcon}>👥</Text>
              <Text className={styles.emptyTitle}>暂无好友动态</Text>
              <Text className={styles.emptyDesc}>添加好友后，可以在这里看到他们今天的打卡情况</Text>
              <View className={styles.addFriendBtn} onClick={() => Taro.navigateTo({ url: '/pages/friends/add/index' })}>
                <Text className={styles.addFriendBtnText}>+ 添加好友</Text>
              </View>
            </View>
          ) : (
            feedData.map((fd) => {
              const checkedIds = new Set(fd.checkins.map((c) => c.habitId))
              const checkedCount = fd.checkins.length
              const totalCount = fd.habits.length
              return (
                <View key={fd.user._openid} className={styles.friendCard}
                  onClick={() => Taro.navigateTo({ url: `/pages/friends/profile/index?openid=${fd.user._openid}` })}>
                  {/* 好友信息头部 */}
                  <View className={styles.cardHeader}>
                    <Image className={styles.avatar} src={fd.user.avatarUrl} mode="aspectFill" />
                    <View className={styles.cardHeaderInfo}>
                      <Text className={styles.friendName}>{fd.user.nickName}</Text>
                      <Text className={styles.cardSub}>今日 {checkedCount}/{totalCount} 完成</Text>
                    </View>
                    {checkedCount === totalCount && totalCount > 0 && (
                      <Text className={styles.allDoneBadge}>全勤🎉</Text>
                    )}
                  </View>

                  {/* 习惯打卡列表 */}
                  {fd.habits.length === 0 ? (
                    <Text className={styles.noHabits}>暂无公开习惯</Text>
                  ) : (
                    fd.habits.map((h) => {
                      const checked = checkedIds.has(h._id)
                      const encouraged = encouragedMap[`${fd.user._openid}_${h._id}`]
                      return (
                        <View key={h._id} className={styles.habitRow}>
                          <View className={styles.habitLeft}>
                            <View className={styles.habitIcon} style={{ background: h.color + '22' }}>
                              <Text className={styles.habitEmoji}>{h.icon}</Text>
                            </View>
                            <View className={styles.habitMeta}>
                              <Text className={styles.habitName}>{h.name}</Text>
                              <Text className={`${styles.habitStatus} ${checked ? styles.habitChecked : ''}`}>
                                {checked ? '✓ 已打卡' : '未打卡'}
                              </Text>
                            </View>
                          </View>
                          {checked && (
                            <View
                              className={`${styles.encourageBtn} ${encouraged ? styles.encourageBtnDone : ''}`}
                              style={encouraged ? { background: h.color + '22', borderColor: h.color } : {}}
                              onClick={(e) => { e.stopPropagation(); handleEncourage(fd, h._id, h.name) }}
                            >
                              <Text className={styles.encourageBtnText} style={encouraged ? { color: h.color } : {}}>
                                {encouraged ? '已鼓励' : '鼓励 👍'}
                              </Text>
                            </View>
                          )}
                        </View>
                      )
                    })
                  )}
                </View>
              )
            })
          )}
          <View className={styles.bottomSpace} />
        </View>
      </ScrollView>
    </View>
  )
}
