import { useState, useEffect } from 'react'
import { View, Text, Input, Textarea, ScrollView } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { useHabitStore } from '@/store/habitStore'
import styles from './index.module.scss'

const ICONS = ['📚', '🏃', '💧', '🧘', '✍️', '🎵', '🌿', '💪', '🥗', '😴', '🎯', '💡', '🔥', '⚡', '🌅']
const COLORS = ['#6c63ff', '#ff6584', '#4caf7d', '#ffa726', '#26c6da', '#ab47bc', '#ef5350', '#42a5f5']

export default function CreateHabit() {
  const router = useRouter()
  const editId = router.params.id
  const { habits, addHabit, updateHabit } = useHabitStore()

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [icon, setIcon] = useState(ICONS[0])
  const [color, setColor] = useState(COLORS[0])
  const [targetDays, setTargetDays] = useState(0)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (editId) {
      const h = habits.find((h) => h.id === editId)
      if (h) {
        setName(h.name)
        setDescription(h.description || '')
        setIcon(h.icon)
        setColor(h.color)
        setTargetDays(h.targetDays)
      }
    }
  }, [editId])

  const handleSave = async () => {
    if (!name.trim()) {
      Taro.showToast({ title: '请输入习惯名称', icon: 'none' })
      return
    }
    if (saving) return
    setSaving(true)
    const data = {
      name: name.trim(),
      description: description.trim() || undefined,
      icon,
      color,
      frequency: 'daily' as const,
      targetDays,
    }
    if (editId) {
      await updateHabit(editId, data)
      Taro.showToast({ title: '已更新', icon: 'success' })
    } else {
      await addHabit(data)
      Taro.showToast({ title: '创建成功', icon: 'success' })
    }
    setSaving(false)
    setTimeout(() => Taro.navigateBack(), 500)
  }

  return (
    <View className={styles.page}>
      <ScrollView scrollY className={styles.scroll}>
        <View className={styles.scrollInner}>
        {/* 预览卡片 */}
        <View className={styles.preview} style={{ background: color + '22' }}>
          <View className={styles.previewIcon} style={{ background: color + '33' }}>
            <Text className={styles.previewEmoji}>{icon}</Text>
          </View>
          <Text className={styles.previewName}>{name || '习惯名称'}</Text>
        </View>

        {/* 名称 */}
        <View className={styles.section}>
          <Text className={styles.label}>习惯名称</Text>
          <Input
            className={styles.input}
            value={name}
            onInput={(e) => setName(e.detail.value)}
            placeholder="例如：每天读书30分钟"
            maxlength={20}
          />
        </View>

        {/* 描述 */}
        <View className={styles.section}>
          <Text className={styles.label}>备注（可选）</Text>
          <Textarea
            className={styles.textarea}
            value={description}
            onInput={(e) => setDescription(e.detail.value)}
            placeholder="添加一些激励自己的话..."
            maxlength={100}
          />
        </View>

        {/* 图标选择 */}
        <View className={styles.section}>
          <Text className={styles.label}>选择图标</Text>
          <View className={styles.iconGrid}>
            {ICONS.map((ic) => (
              <View
                key={ic}
                className={`${styles.iconItem} ${ic === icon ? styles.iconSelected : ''}`}
                style={ic === icon ? { borderColor: color, background: color + '22' } : {}}
                onClick={() => setIcon(ic)}
              >
                <Text className={styles.iconEmoji}>{ic}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* 颜色选择 */}
        <View className={styles.section}>
          <Text className={styles.label}>选择颜色</Text>
          <View className={styles.colorRow}>
            {COLORS.map((c) => (
              <View
                key={c}
                className={`${styles.colorDot} ${c === color ? styles.colorSelected : ''}`}
                style={{ background: c }}
                onClick={() => setColor(c)}
              />
            ))}
          </View>
        </View>

        {/* 目标天数 */}
        <View className={styles.section}>
          <Text className={styles.label}>目标天数</Text>
          <View className={styles.targetRow}>
            {[0, 21, 30, 66, 100].map((d) => (
              <View
                key={d}
                className={`${styles.targetItem} ${d === targetDays ? styles.targetSelected : ''}`}
                style={d === targetDays ? { background: color, borderColor: color } : {}}
                onClick={() => setTargetDays(d)}
              >
                <Text className={styles.targetText} style={d === targetDays ? { color: '#fff' } : {}}>
                  {d === 0 ? '永久' : `${d}天`}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View className={styles.spacer} />
        </View>
      </ScrollView>

      {/* 底部保存按钮 */}
      <View className={styles.footer}>
        <View
          className={`${styles.saveBtn} ${saving ? styles.saveBtnLoading : ''}`}
          style={{ background: saving ? undefined : color }}
          onClick={handleSave}
        >
          <Text className={styles.saveBtnText}>
            {saving ? '保存中…' : (editId ? '保存修改' : '创建习惯')}
          </Text>
        </View>
      </View>
    </View>
  )
}
