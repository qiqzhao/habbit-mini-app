import { useEffect, useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { useHabitStore } from '@/store/habitStore'
import { useCheckInStore } from '@/store/checkinStore'
import CalendarHeatmap from '@/components/CalendarHeatmap'
import ProgressRing from '@/components/ProgressRing'
import { today } from '@/utils/date'
import { getStatusBarHeight } from '@/utils/statusBar'
import styles from './index.module.scss'

export default function HabitDetail() {
  const router = useRouter()
  const { id } = router.params
  const { habits, archiveHabit } = useHabitStore()
  const { checkIns, isCheckedToday, checkIn, undoCheckIn, getStatsForHabit, load: loadCheckIns } = useCheckInStore()
  const [, forceUpdate] = useState(0)

  useEffect(() => {
    loadCheckIns()
  }, [])

  const habit = habits.find((h) => h.id === id)
  if (!habit) {
    return (
      <View className={styles.notFound}>
        <Text>习惯不存在</Text>
      </View>
    )
  }

  const stats = getStatsForHabit(habit.id, habit.createdAt)
  const checked = isCheckedToday(habit.id)

  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1

  const handleCheck = () => {
    Taro.vibrateShort({ type: 'light' })
    if (checked) {
      undoCheckIn(habit.id)
    } else {
      checkIn(habit.id)
    }
    forceUpdate((n) => n + 1)
  }

  const handleEdit = () => {
    Taro.navigateTo({ url: `/pages/habit/create/index?id=${habit.id}` })
  }

  const handleArchive = () => {
    Taro.showModal({
      title: '归档习惯',
      content: `确定要归档"${habit.name}"吗？已打卡记录将保留。`,
      success: (res) => {
        if (res.confirm) {
          archiveHabit(habit.id)
          Taro.navigateBack()
        }
      },
    })
  }

  const targetLabel = habit.targetDays === 0 ? '永久坚持' : `目标 ${habit.targetDays} 天`
  const progressToTarget = habit.targetDays === 0
    ? stats.completionRate
    : Math.min(stats.totalDays / habit.targetDays, 1)

  return (
    <View className={styles.page}>
      {/* 顶部操作栏 */}
      <View className={styles.topBar} style={{ paddingTop: `${getStatusBarHeight() + 16}px` }}>
        <View className={styles.backBtn} onClick={() => Taro.navigateBack()}>
          <Text className={styles.backIcon}>‹</Text>
        </View>
        <View className={styles.topActions}>
          <View className={styles.actionBtn} onClick={handleEdit}>
            <Text className={styles.actionText}>编辑</Text>
          </View>
          <View className={styles.actionBtn} onClick={handleArchive}>
            <Text className={styles.actionText}>归档</Text>
          </View>
        </View>
      </View>

      <ScrollView scrollY className={styles.scroll}>
        {/* 习惯头部信息 */}
        <View className={styles.heroCard} style={{ background: habit.color + '18' }}>
          <View className={styles.heroIcon} style={{ background: habit.color + '33' }}>
            <Text className={styles.heroEmoji}>{habit.icon}</Text>
          </View>
          <Text className={styles.heroName}>{habit.name}</Text>
          {habit.description && (
            <Text className={styles.heroDesc}>{habit.description}</Text>
          )}
          <Text className={styles.heroTarget}>{targetLabel}</Text>
        </View>

        {/* 今日打卡按钮 */}
        <View
          className={`${styles.checkBtn} ${checked ? styles.checkBtnDone : ''}`}
          style={checked ? { background: habit.color, borderColor: habit.color } : { borderColor: habit.color }}
          onClick={handleCheck}
        >
          <Text className={styles.checkBtnIcon}>{checked ? '✓' : '○'}</Text>
          <Text
            className={styles.checkBtnText}
            style={checked ? { color: '#fff' } : { color: habit.color }}
          >
            {checked ? '今日已打卡' : '点击打卡'}
          </Text>
        </View>

        {/* 统计数据 */}
        <View className={styles.statsRow}>
          <View className={styles.statItem}>
            <Text className={styles.statValue} style={{ color: habit.color }}>
              {stats.currentStreak}
            </Text>
            <Text className={styles.statLabel}>连续天数</Text>
          </View>
          <View className={styles.statDivider} />
          <View className={styles.statItem}>
            <Text className={styles.statValue} style={{ color: habit.color }}>
              {stats.longestStreak}
            </Text>
            <Text className={styles.statLabel}>最长连续</Text>
          </View>
          <View className={styles.statDivider} />
          <View className={styles.statItem}>
            <Text className={styles.statValue} style={{ color: habit.color }}>
              {stats.totalDays}
            </Text>
            <Text className={styles.statLabel}>累计打卡</Text>
          </View>
        </View>

        {/* 目标进度 */}
        <View className={styles.card}>
          <Text className={styles.cardTitle}>目标完成度</Text>
          <View className={styles.ringWrap}>
            <ProgressRing
              rate={progressToTarget}
              size={160}
              strokeWidth={12}
              color={habit.color}
              label={habit.targetDays === 0 ? '完成率' : `${stats.totalDays}/${habit.targetDays}天`}
            />
          </View>
        </View>

        {/* 本月打卡日历 */}
        <View className={styles.card}>
          <Text className={styles.cardTitle}>{month}月打卡记录</Text>
          <CalendarHeatmap
            year={year}
            month={month}
            checkedDates={stats.checkedDates}
            color={habit.color}
          />
        </View>

        <View className={styles.bottomSpace} />
      </ScrollView>
    </View>
  )
}
