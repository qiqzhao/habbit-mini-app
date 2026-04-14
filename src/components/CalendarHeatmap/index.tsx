import { View, Text } from '@tarojs/components'
import { getDaysInMonth, formatDate } from '@/utils/date'
import styles from './index.module.scss'

interface Props {
  year: number
  month: number
  checkedDates: string[]
  color?: string
}

const WEEK_LABELS = ['日', '一', '二', '三', '四', '五', '六']

export default function CalendarHeatmap({ year, month, checkedDates, color = '#6c63ff' }: Props) {
  const days = getDaysInMonth(year, month)
  const checkedSet = new Set(checkedDates)
  const todayStr = formatDate(new Date())

  // 第一天是星期几（0=日）
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay()
  const blanks = Array(firstDayOfWeek).fill(null)

  return (
    <View className={styles.wrap}>
      <View className={styles.header}>
        {WEEK_LABELS.map((w) => (
          <Text key={w} className={styles.weekLabel}>{w}</Text>
        ))}
      </View>
      <View className={styles.grid}>
        {blanks.map((_, i) => (
          <View key={`blank-${i}`} className={styles.dayCell} />
        ))}
        {days.map((d) => {
          const checked = checkedSet.has(d)
          const isToday = d === todayStr
          return (
            <View
              key={d}
              className={`${styles.dayCell} ${checked ? styles.checked : ''} ${isToday ? styles.today : ''}`}
              style={checked ? { background: color, borderColor: color } : {}}
            >
              <Text className={styles.dayNum}>{parseInt(d.split('-')[2])}</Text>
            </View>
          )
        })}
      </View>
    </View>
  )
}
