import { useEffect, useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useHabitStore } from '@/store/habitStore'
import { useCheckInStore } from '@/store/checkinStore'
import HabitCard from '@/components/HabitCard'
import { today, friendlyDate } from '@/utils/date'
import styles from './index.module.scss'

export default function Index() {
  const { load: loadHabits, activeHabits } = useHabitStore()
  const { load: loadCheckIns, isCheckedToday, checkIn, undoCheckIn, getStatsForHabit, getTodayCompletionRate } = useCheckInStore()
  const [, forceUpdate] = useState(0)

  useEffect(() => {
    loadHabits()
    loadCheckIns()
  }, [])

  // 每次页面显示时刷新（从创建页返回后）
  Taro.useDidShow(() => {
    loadHabits()
    loadCheckIns()
    forceUpdate((n) => n + 1)
  })

  const habits = activeHabits()
  const activeIds = habits.map((h) => h.id)
  const completionRate = getTodayCompletionRate(activeIds)
  const checkedCount = activeIds.filter((id) => isCheckedToday(id)).length

  const handleCheck = (habitId: string) => {
    if (isCheckedToday(habitId)) {
      undoCheckIn(habitId)
    } else {
      checkIn(habitId)
    }
    forceUpdate((n) => n + 1)
  }

  const goCreate = () => {
    Taro.navigateTo({ url: '/pages/habit/create/index' })
  }

  const goDetail = (id: string) => {
    Taro.navigateTo({ url: `/pages/habit/detail/index?id=${id}` })
  }

  return (
    <View className={styles.page}>
      {/* 顶部 Header */}
      <View className={styles.header}>
        <View>
          <Text className={styles.dateText}>{friendlyDate(today())}</Text>
          <Text className={styles.titleText}>我的习惯</Text>
        </View>
        <View className={styles.addBtn} onClick={goCreate}>
          <Text className={styles.addIcon}>+</Text>
        </View>
      </View>

      {/* 进度卡片 */}
      {habits.length > 0 && (
        <View className={styles.progressCard}>
          <View className={styles.progressInfo}>
            <Text className={styles.progressTitle}>今日进度</Text>
            <Text className={styles.progressCount}>
              {checkedCount} / {habits.length} 完成
            </Text>
          </View>
          <View className={styles.progressBarWrap}>
            <View
              className={styles.progressBar}
              style={{ width: `${completionRate * 100}%` }}
            />
          </View>
          {completionRate === 1 && (
            <Text className={styles.allDone}>🎉 全部完成！太棒了！</Text>
          )}
        </View>
      )}

      {/* 习惯列表 */}
      <ScrollView scrollY className={styles.list}>
        {habits.length === 0 ? (
          <View className={styles.empty}>
            <Text className={styles.emptyIcon}>🌱</Text>
            <Text className={styles.emptyTitle}>开始你的第一个习惯</Text>
            <Text className={styles.emptyDesc}>坚持21天，养成好习惯</Text>
            <View className={styles.emptyBtn} onClick={goCreate}>
              <Text className={styles.emptyBtnText}>创建习惯</Text>
            </View>
          </View>
        ) : (
          <View className={styles.listInner}>
            {habits.map((habit) => {
              const stats = getStatsForHabit(habit.id, habit.createdAt)
              return (
                <HabitCard
                  key={habit.id}
                  habit={habit}
                  checked={isCheckedToday(habit.id)}
                  streak={stats.currentStreak}
                  onCheck={() => handleCheck(habit.id)}
                  onPress={() => goDetail(habit.id)}
                />
              )
            })}
            <View className={styles.bottomSpace} />
          </View>
        )}
      </ScrollView>
    </View>
  )
}
