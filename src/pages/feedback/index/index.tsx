import { useState } from 'react'
import { View, Text, Textarea, Input, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useUserStore } from '@/store/userStore'
import { getStatusBarHeight } from '@/utils/statusBar'
import styles from './index.module.scss'

const TYPES = [
  { key: 'bug', label: '问题反馈', emoji: '🐛' },
  { key: 'feature', label: '功能建议', emoji: '💡' },
  { key: 'other', label: '其他', emoji: '💬' },
]

export default function Feedback() {
  const { user } = useUserStore()
  const [type, setType] = useState('bug')
  const [content, setContent] = useState('')
  const [contact, setContact] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (!content.trim()) {
      Taro.showToast({ title: '请填写反馈内容', icon: 'none' })
      return
    }
    setSubmitting(true)

    const entry = {
      type,
      content: content.trim(),
      contact: contact.trim(),
      nickName: user?.nickName ?? '',
      avatarUrl: user?.avatarUrl ?? '',
      createdAt: new Date().toISOString(),
    }

    try {
      const existing: object[] = Taro.getStorageSync('user_feedbacks') || []
      Taro.setStorageSync('user_feedbacks', [...existing, { id: `fb_${Date.now()}`, ...entry }])
      Taro.showToast({ title: '提交成功，感谢反馈！', icon: 'success' })
      setTimeout(() => Taro.navigateBack(), 1200)
    } catch {
      Taro.showToast({ title: '提交失败，请重试', icon: 'none' })
      setSubmitting(false)
    }
  }

  return (
    <View className={styles.page}>
      <View className={styles.topBar} style={{ paddingTop: `${getStatusBarHeight() + 16}px` }}>
        <View className={styles.backBtn} onClick={() => Taro.navigateBack()}>
          <Text className={styles.backIcon}>‹</Text>
        </View>
        <Text className={styles.title}>意见反馈</Text>
        <View style={{ width: '72px' }} />
      </View>

      <ScrollView scrollY className={styles.scroll}>
        <View className={styles.scrollInner}>

          <View className={styles.section}>
            <Text className={styles.label}>反馈类型</Text>
            <View className={styles.typeRow}>
              {TYPES.map((t) => (
                <View
                  key={t.key}
                  className={`${styles.typeChip} ${type === t.key ? styles.typeChipActive : ''}`}
                  onClick={() => setType(t.key)}
                >
                  <Text className={styles.typeEmoji}>{t.emoji}</Text>
                  <Text className={`${styles.typeLabel} ${type === t.key ? styles.typeLabelActive : ''}`}>{t.label}</Text>
                </View>
              ))}
            </View>
          </View>

          <View className={styles.section}>
            <View className={styles.labelRow}>
              <Text className={styles.label}>反馈内容</Text>
              <Text className={styles.charCount}>{content.length}/500</Text>
            </View>
            <Textarea
              className={styles.textarea}
              value={content}
              onInput={(e) => setContent(e.detail.value)}
              placeholder="请描述你遇到的问题或建议，越详细越好…"
              maxlength={500}
              autoHeight
            />
          </View>

          <View className={styles.section}>
            <Text className={styles.label}>联系方式（可选）</Text>
            <Input
              className={styles.input}
              value={contact}
              onInput={(e) => setContact(e.detail.value)}
              placeholder="微信号 / QQ / 邮箱，方便我们联系你"
              maxlength={100}
            />
          </View>

          <View className={styles.tip}>
            <Text className={styles.tipText}>你的反馈将帮助我们持续改进，感谢支持 🙏</Text>
          </View>

          <View className={styles.spacer} />
        </View>
      </ScrollView>

      <View className={styles.footer}>
        <View
          className={`${styles.submitBtn} ${submitting ? styles.submitBtnDisabled : ''}`}
          onClick={submitting ? undefined : handleSubmit}
        >
          <Text className={styles.submitBtnText}>提交反馈</Text>
        </View>
      </View>
    </View>
  )
}
