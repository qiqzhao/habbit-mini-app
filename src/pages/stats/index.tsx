import { useEffect, useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useHabitStore } from '@/store/habitStore'
import { useCheckInStore } from '@/store/checkinStore'
import ProgressRing from '@/components/ProgressRing'
import WeekBarChart from '@/components/WeekBarChart'
import { today, getCurrentWeekDays, getCurrentMonthDays } from '@/utils/date'
import styles from './index.module.scss'

export default function Stats() {
  const { load: loadHabits, activeHabits, habits } = useHabitStore()
  const { load: loadCheckIns, checkIns, getStatsForHabit, isCheckedToday } = useCheckInStore()
  const [, forceUpdate] = useState(0)

  useEffect(() => {
    loadHabits()
    loadCheckIns()
  }, [])

  Taro.useDidShow(() => {
    loadHabits()
    loadCheckIns()
    forceUpdate((n) => n + 1)
  })

  const active = activeHabits()
  const archived = habits.filter((h) => !!h.archivedAt)
  const activeIds = active.map((h) => h.id)

  // ── 今日 ──────────────────────────────────────────
  const todayRate = active.length === 0
    ? 0
    : active.filter((h) => isCheckedToday(h.id)).length / active.length

  const topStreakHabit = active.reduce<{ name: string; streak: number } | null>((top, h) => {
    const s = getStatsForHabit(h.id, h.createdAt)
    return (!top || s.currentStreak > top.streak) ? { name: h.name, streak: s.currentStreak } : top
  }, null)

  // ── 本周 ──────────────────────────────────────────
  const weekDays = getCurrentWeekDays()
  const todayStr = today()

  const weekDayData = weekDays.map((date) => {
    const count = checkIns.filter((c) => activeIds.includes(c.habitId) && c.date === date).length
    const rate = active.length === 0 || date > todayStr ? 0 : count / active.length
    return { date, rate, count }
  })

  const weekCheckins = weekDayData.reduce((s, d) => s + d.count, 0)
  const weekActiveDays = weekDayData.filter((d) => d.date <= todayStr && d.count > 0).length
  const weekPassedDays = weekDays.filter((d) => d <= todayStr).length
  const weekRate = (weekPassedDays === 0 || active.length === 0)
    ? 0
    : weekCheckins / (weekPassedDays * active.length)

  // 本周最佳日（完成率最高）
  const bestDay = weekDayData
    .filter((d) => d.date <= todayStr && d.count > 0)
    .sort((a, b) => b.rate - a.rate)[0]

  // ── 本月 ──────────────────────────────────────────
  const monthDays = getCurrentMonthDays()
  const monthCheckins = checkIns.filter(
    (c) => activeIds.includes(c.habitId) && monthDays.includes(c.date)
  ).length
  const monthActiveDays = new Set(
    checkIns.filter((c) => activeIds.includes(c.habitId) && monthDays.includes(c.date)).map((c) => c.date)
  ).size
  const monthRate = (monthDays.length === 0 || active.length === 0)
    ? 0
    : monthCheckins / (monthDays.length * active.length)

  // 本月最长连续（跨所有习惯，只要当天有任意打卡就算活跃）
  const monthActiveDateSet = new Set(
    checkIns.filter((c) => activeIds.includes(c.habitId) && monthDays.includes(c.date)).map((c) => c.date)
  )
  let monthLongestStreak = 0
  let tempStreak = 0
  for (const d of monthDays) {
    if (monthActiveDateSet.has(d)) {
      tempStreak++
      monthLongestStreak = Math.max(monthLongestStreak, tempStreak)
    } else {
      tempStreak = 0
    }
  }

  // ── 各习惯 ────────────────────────────────────────
  const totalCheckins = active.reduce((sum, h) => sum + getStatsForHabit(h.id, h.createdAt).totalDays, 0)
  const avgRate = active.length === 0
    ? 0
    : active.reduce((sum, h) => sum + getStatsForHabit(h.id, h.createdAt).completionRate, 0) / active.length

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.title}>统计</Text>
        <View
          className={styles.feedbackBtn}
          onClick={() => Taro.navigateTo({ url: '/pages/feedback/index/index' })}
        >
          <Text className={styles.feedbackBtnText}>💬 反馈</Text>
        </View>
      </View>

      <ScrollView scrollY className={styles.scroll}>
        <View className={styles.scrollInner}>

          {/* ── 今日概览 ── */}
          <View className={styles.overviewCard}>
            <View className={styles.overviewLeft}>
              <Text className={styles.overviewTitle}>今日完成率</Text>
              <Text className={styles.overviewSub}>共 {active.length} 个习惯</Text>
              {topStreakHabit && topStreakHabit.streak > 0 && (
                <Text className={styles.overviewSub}>🔥 {topStreakHabit.name} 连续 {topStreakHabit.streak} 天</Text>
              )}
            </View>
            <ProgressRing rate={todayRate} size={140} strokeWidth={10} color="#6c63ff" label="今日" />
          </View>

          {/* ── 累计数字 ── */}
          <View className={styles.numbersRow}>
            <View className={styles.numberItem}>
              <Text className={styles.numberValue}>{active.length}</Text>
              <Text className={styles.numberLabel}>进行中</Text>
            </View>
            <View className={styles.numberItem}>
              <Text className={styles.numberValue}>{totalCheckins}</Text>
              <Text className={styles.numberLabel}>总打卡次</Text>
            </View>
            <View className={styles.numberItem}>
              <Text className={styles.numberValue}>{Math.round(avgRate * 100)}%</Text>
              <Text className={styles.numberLabel}>平均完成</Text>
            </View>
          </View>

          {/* ── 本周总结 ── */}
          <Text className={styles.sectionTitle}>本周总结</Text>
          <View className={styles.card}>
            <View className={styles.summaryRow}>
              <View className={styles.summaryItem}>
                <Text className={styles.summaryValue} style={{ color: '#6c63ff' }}>{weekCheckins}</Text>
                <Text className={styles.summaryLabel}>本周打卡</Text>
              </View>
              <View className={styles.summaryItem}>
                <Text className={styles.summaryValue} style={{ color: '#4caf7d' }}>{weekActiveDays}<Text className={styles.summaryUnit}>天</Text></Text>
                <Text className={styles.summaryLabel}>活跃天数</Text>
              </View>
              <View className={styles.summaryItem}>
                <Text className={styles.summaryValue} style={{ color: '#ffa726' }}>{Math.round(weekRate * 100)}%</Text>
                <Text className={styles.summaryLabel}>完成率</Text>
              </View>
            </View>
            {bestDay && (
              <Text className={styles.bestDayTip}>
                🏆 最佳：周{['日','一','二','三','四','五','六'][new Date(bestDay.date).getDay()]}，完成 {bestDay.count} 次
              </Text>
            )}
            <WeekBarChart days={weekDayData} color="#6c63ff" />
          </View>

          {/* ── 本月总结 ── */}
          <Text className={styles.sectionTitle}>本月总结</Text>
          <View className={styles.card}>
            <View className={styles.monthGrid}>
              <View className={styles.monthItem}>
                <Text className={styles.monthValue} style={{ color: '#6c63ff' }}>{monthCheckins}</Text>
                <Text className={styles.monthLabel}>打卡次数</Text>
              </View>
              <View className={styles.monthItem}>
                <Text className={styles.monthValue} style={{ color: '#4caf7d' }}>{monthActiveDays}</Text>
                <Text className={styles.monthLabel}>活跃天数</Text>
              </View>
              <View className={styles.monthItem}>
                <Text className={styles.monthValue} style={{ color: '#ffa726' }}>{monthLongestStreak}</Text>
                <Text className={styles.monthLabel}>最长连续</Text>
              </View>
              <View className={styles.monthItem}>
                <Text className={styles.monthValue} style={{ color: '#ef5350' }}>{Math.round(monthRate * 100)}%</Text>
                <Text className={styles.monthLabel}>月完成率</Text>
              </View>
            </View>
            {/* 月度进度条 */}
            <View className={styles.monthProgress}>
              <View className={styles.monthProgressInfo}>
                <Text className={styles.monthProgressLabel}>月进度</Text>
                <Text className={styles.monthProgressText}>{monthDays.length} / {new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()} 天</Text>
              </View>
              <View className={styles.progressBarWrap}>
                <View
                  className={styles.progressBar}
                  style={{ width: `${(monthDays.length / new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()) * 100}%` }}
                />
              </View>
            </View>
          </View>

          {/* ── 各习惯完成率 ── */}
          <Text className={styles.sectionTitle}>各习惯完成率</Text>
          {active.length === 0 ? (
            <View className={styles.empty}>
              <Text className={styles.emptyText}>暂无习惯数据</Text>
            </View>
          ) : (
            active.map((habit) => {
              const stats = getStatsForHabit(habit.id, habit.createdAt)
              return (
                <View key={habit.id} className={styles.habitStatCard}
                  onClick={() => Taro.navigateTo({ url: `/pages/habit/detail/index?id=${habit.id}` })}
                >
                  <View className={styles.habitStatLeft}>
                    <View className={styles.habitIcon} style={{ background: habit.color + '22' }}>
                      <Text className={styles.habitEmoji}>{habit.icon}</Text>
                    </View>
                    <View className={styles.habitStatInfo}>
                      <Text className={styles.habitStatName}>{habit.name}</Text>
                      <Text className={styles.habitStatSub}>累计 {stats.totalDays} 天 · 最长 {stats.longestStreak} 天</Text>
                    </View>
                  </View>
                  <View className={styles.habitStatRight}>
                    <Text className={styles.habitStatRate} style={{ color: habit.color }}>
                      {Math.round(stats.completionRate * 100)}%
                    </Text>
                    {stats.currentStreak > 0 && (
                      <Text className={styles.habitStatStreak}>🔥 {stats.currentStreak}</Text>
                    )}
                  </View>
                </View>
              )
            })
          )}

          {/* ── 已归档 ── */}
          {archived.length > 0 && (
            <>
              <Text className={styles.sectionTitle}>已归档 ({archived.length})</Text>
              {archived.map((habit) => {
                const stats = getStatsForHabit(habit.id, habit.createdAt)
                return (
                  <View key={habit.id} className={`${styles.habitStatCard} ${styles.archivedCard}`}>
                    <View className={styles.habitStatLeft}>
                      <View className={styles.habitIcon} style={{ background: '#e0e0e0' }}>
                        <Text className={styles.habitEmoji}>{habit.icon}</Text>
                      </View>
                      <View className={styles.habitStatInfo}>
                        <Text className={`${styles.habitStatName} ${styles.archivedName}`}>{habit.name}</Text>
                        <Text className={styles.habitStatSub}>累计 {stats.totalDays} 天</Text>
                      </View>
                    </View>
                  </View>
                )
              })}
            </>
          )}

          <View className={styles.bottomSpace} />
        </View>
      </ScrollView>
    </View>
  )
}
