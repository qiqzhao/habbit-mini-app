import { View, Text } from '@tarojs/components'
import styles from './index.module.scss'

interface Props {
  rate: number      // 0-1
  size?: number     // px
  strokeWidth?: number
  color?: string
  label?: string
}

export default function ProgressRing({
  rate,
  size = 120,
  strokeWidth = 8,
  color = '#6c63ff',
  label,
}: Props) {
  const r = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * r
  const offset = circumference * (1 - Math.min(rate, 1))
  const pct = Math.round(rate * 100)

  return (
    <View className={styles.wrap} style={{ width: `${size}px`, height: `${size}px` }}>
      <svg width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#ebebf0"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <View className={styles.center}>
        <Text className={styles.pct}>{pct}%</Text>
        {label && <Text className={styles.label}>{label}</Text>}
      </View>
    </View>
  )
}
