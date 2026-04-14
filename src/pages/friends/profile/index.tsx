import { useEffect, useState } from 'react'
import { View, Text, Image, ScrollView } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { request } from '@/utils/api'
import { today } from '@/utils/date'
import { useEncouragementStore } from '@/store/encouragementStore'
import { getStatusBarHeight } from '@/utils/statusBar'
import type { FriendDayData } from '@/types'
import styles from './index.module.scss'

const EMOJIS = ['👍', '🔥', '💪', '🎉', '⚡', '🌟']

export default function FriendProfile() {
  const router = useRouter()
  const { openid: friendOpenid } = router.params
  const { sendEncouragement } = useEncouragementStore()

  const [data, setData] = useState<FriendDayData | null>(null)
  const [loading, setLoading] = useState(true)
  const [encouragedMap, setEncouragedMap] = useState<Record<string, boolean>>({})

  const todayStr = today()

  useEffect(() => {
    if (!friendOpenid) return
    setLoading(true)
    request<{ success: boolean } & FriendDayData>(
      'GET', `/api/friends/feed?friendOpenid=${friendOpenid}&date=${todayStr}`
    ).then((res) => {
      if (res?.success) setData({ user: res.user, habits: res.habits, checkins: res.checkins })
      setLoading(false)
    })
  }, [friendOpenid])

  if (loading) {
    return (
      <View className={styles.page}>
        <View className={styles.loading}><Text>加载中...</Text></View>
      </View>
    )
  }

  if (!data) {
    return (
      <View className={styles.page}>
        <View className={styles.loading}><Text>无法获取好友数据</Text></View>
      </View>
    )
  }

  const checkedIds = new Set(data.checkins.map((c) => c.habitId))
  const checkedCount = data.checkins.length
  const totalCount = data.habits.length
  const completionRate = totalCount === 0 ? 0 : checkedCount / totalCount

  const handleEncourage = (habitId: string, habitName: string) => {
    const key = habitId
    if (encouragedMap[key]) {
      Taro.showToast({ title: '今天已鼓励过啦', icon: 'none' })
      return
    }
    Taro.showActionSheet({
      itemList: EMOJIS,
      success: async (res) => {
        const emoji = EMOJIS[res.tapIndex]
        const ok = await sendEncouragement({
          toOpenid: friendOpenid,
          habitId,
          habitName,
          date: todayStr,
          emoji,
        })
        if (ok) {
          setEncouragedMap((m) => ({ ...m, [key]: true }))
          Taro.showToast({ title: `已发送 ${emoji}`, icon: 'none' })
        }
      },
    })
  }

  return (
    <View className={styles.page}>
      <View className={styles.topBar} style={{ paddingTop: `${getStatusBarHeight() + 16}px` }}>
        <View className={styles.backBtn} onClick={() => Taro.navigateBack()}>
          <Text className={styles.backIcon}>‹</Text>
        </View>
      </View>

      <ScrollView scrollY className={styles.scroll}>
        <View className={styles.scrollInner}>
          {/* 好友头像 */}
          <View className={styles.profileHeader}>
            <Image className={styles.bigAvatar} src={data.user?.avatarUrl || ''} mode="aspectFill" />
            <Text className={styles.profileName}>{data.user?.nickName}</Text>
            <View className={styles.progressBar}>
              <View className={styles.progressFill} style={{ width: `${completionRate * 100}%` }} />
            </View>
            <Text className={styles.progressLabel}>今日 {checkedCount}/{totalCount} 完成</Text>
          </View>

          {/* 今日习惯 */}
          <Text className={styles.sectionTitle}>今日习惯</Text>
          {data.habits.length === 0 ? (
            <View className={styles.emptyCard}>
              <Text className={styles.emptyText}>暂无公开习惯</Text>
            </View>
          ) : (
            data.habits.map((h) => {
              const checked = checkedIds.has(h._id)
              const encouraged = encouragedMap[h._id]
              return (
                <View key={h._id} className={`${styles.habitCard} ${checked ? styles.habitCardDone : ''}`}>
                  <View className={styles.habitLeft}>
                    <View className={styles.habitIcon} style={{ background: h.color + '22' }}>
                      <Text className={styles.habitEmoji}>{h.icon}</Text>
                    </View>
                    <View>
                      <Text className={styles.habitName}>{h.name}</Text>
                      <Text className={`${styles.habitStatus} ${checked ? styles.statusDone : ''}`}>
                        {checked ? '✓ 已打卡' : '未打卡'}
                      </Text>
                    </View>
                  </View>
                  {checked && (
                    <View
                      className={`${styles.encourageBtn} ${encouraged ? styles.encourageBtnDone : ''}`}
                      style={encouraged ? { background: h.color + '22', borderColor: h.color } : {}}
                      onClick={() => handleEncourage(h._id, h.name)}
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
          <View className={styles.bottomSpace} />
        </View>
      </ScrollView>
    </View>
  )
}
