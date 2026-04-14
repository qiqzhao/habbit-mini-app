import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import type { Habit } from '@/types'
import styles from './index.module.scss'

interface Props {
  habit: Habit
  checked: boolean
  streak: number
  onCheck: () => void
  onPress?: () => void
}

export default function HabitCard({ habit, checked, streak, onCheck, onPress }: Props) {
  const handleCheck = (e: any) => {
    e.stopPropagation()
    Taro.vibrateShort({ type: 'light' })
    onCheck()
  }

  return (
    <View className={styles.card} onClick={onPress}>
      <View className={styles.left}>
        <View className={styles.icon} style={{ background: habit.color + '22' }}>
          <Text className={styles.emoji}>{habit.icon}</Text>
        </View>
        <View className={styles.info}>
          <Text className={styles.name}>{habit.name}</Text>
          {streak > 0 && (
            <Text className={styles.streak}>连续 {streak} 天</Text>
          )}
        </View>
      </View>
      <View
        className={`${styles.checkBtn} ${checked ? styles.checked : ''}`}
        style={checked ? { background: habit.color } : {}}
        onClick={handleCheck}
      >
        <Text className={styles.checkIcon}>{checked ? '✓' : ''}</Text>
      </View>
    </View>
  )
}
