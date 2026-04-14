import { useState } from 'react'
import { View, Text, Input } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useUserStore } from '@/store/userStore'
import { useFriendStore } from '@/store/friendStore'
import { getStatusBarHeight } from '@/utils/statusBar'
import styles from './index.module.scss'

export default function AddFriend() {
  const { user } = useUserStore()
  const { addFriend } = useFriendStore()
  const topPadding = getStatusBarHeight() + 16
  const [openid, setOpenid] = useState('')
  const [loading, setLoading] = useState(false)

  const myOpenid = user?._openid || ''

  const handleShareCode = () => {
    Taro.setClipboardData({ data: myOpenid })
      .then(() => Taro.showToast({ title: '已复制邀请码', icon: 'success' }))
  }

  const handleAdd = async () => {
    const trimmed = openid.trim()
    if (!trimmed) {
      Taro.showToast({ title: '请输入对方的邀请码', icon: 'none' })
      return
    }
    setLoading(true)
    const result = await addFriend(trimmed)
    setLoading(false)

    if (result.success) {
      Taro.showToast({ title: '好友请求已发送', icon: 'success' })
      setTimeout(() => Taro.navigateBack(), 800)
    } else {
      const msgs: Record<string, string> = {
        invalid_target: '不能添加自己',
        user_not_found: '用户不存在',
        already_exists: '已是好友或请求已发送',
        network_error: '网络异常，请重试',
      }
      Taro.showToast({ title: msgs[result.error || ''] || '发送失败', icon: 'none' })
    }
  }

  return (
    <View className={styles.page}>
      <View className={styles.topBar} style={{ paddingTop: `${topPadding}px` }}>
        <View className={styles.backBtn} onClick={() => Taro.navigateBack()}>
          <Text className={styles.backIcon}>‹</Text>
        </View>
        <Text className={styles.pageTitle}>添加好友</Text>
        <View style={{ width: '72px' }} />
      </View>

      <View className={styles.content}>
        {/* 我的邀请码 */}
        <View className={styles.myCodeCard}>
          <Text className={styles.myCodeLabel}>我的邀请码</Text>
          <Text className={styles.myCodeValue}>{myOpenid || '登录后显示'}</Text>
          <View className={styles.copyBtn} onClick={handleShareCode}>
            <Text className={styles.copyBtnText}>复制邀请码</Text>
          </View>
          <Text className={styles.myCodeTip}>将邀请码发给好友，让对方输入即可添加</Text>
        </View>

        {/* 输入对方邀请码 */}
        <View className={styles.inputSection}>
          <Text className={styles.inputLabel}>输入好友邀请码</Text>
          <Input
            className={styles.input}
            value={openid}
            onInput={(e) => setOpenid(e.detail.value)}
            placeholder="粘贴好友的邀请码"
          />
          <View
            className={`${styles.addBtn} ${loading ? styles.addBtnDisabled : ''}`}
            onClick={loading ? undefined : handleAdd}
          >
            <Text className={styles.addBtnText}>{loading ? '发送中...' : '发送好友请求'}</Text>
          </View>
        </View>
      </View>
    </View>
  )
}
