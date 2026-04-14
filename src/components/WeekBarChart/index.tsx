import { View, Text } from '@tarojs/components'
import { today, weekDayLabel } from '@/utils/date'
import styles from './index.module.scss'

interface DayData {
  date: string   // 'YYYY-MM-DD'
  rate: number   // 0-1，当天所有习惯的完成率
  count: number  // 当天打卡次数
}

interface Props {
  days: DayData[]
  color?: string
}

export default function WeekBarChart({ days, color = '#6c63ff' }: Props) {
  const todayStr = today()
  const maxCount = Math.max(...days.map((d) => d.count), 1)

  return (
    <View className={styles.wrap}>
      {days.map((d) => {
        const isToday = d.date === todayStr
        const isFuture = d.date > todayStr
        const barH = isFuture ? 0 : Math.max(d.rate * 100, d.count > 0 ? 8 : 0)

        return (
          <View key={d.date} className={styles.col}>
            {/* 打卡次数气泡 */}
            <View className={styles.countWrap}>
              {d.count > 0 && (
                <Text className={styles.count}>{d.count}</Text>
              )}
            </View>
            {/* 柱子 */}
            <View className={styles.barTrack}>
              <View
                className={styles.bar}
                style={{
                  height: `${barH}%`,
                  background: isFuture ? 'transparent' : isToday ? color : color + 'aa',
                }}
              />
            </View>
            {/* 星期标签 */}
            <Text
              className={styles.label}
              style={isToday ? { color, fontWeight: '700' } : {}}
            >
              {weekDayLabel(d.date)}
            </Text>
            {isToday && <View className={styles.dot} style={{ background: color }} />}
          </View>
        )
      })}
    </View>
  )
}
