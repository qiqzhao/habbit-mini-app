import { useEffect } from 'react'
import { View, Text, Image, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useEncouragementStore } from '@/store/encouragementStore'
import { friendlyDate } from '@/utils/date'
import { getStatusBarHeight } from '@/utils/statusBar'
import styles from './index.module.scss'

export default function Messages() {
  const { received, loadReceived, markAllRead, unreadCount } = useEncouragementStore()

  useEffect(() => {
    loadReceived()
    markAllRead()
  }, [])

  return (
    <View className={styles.page}>
      <View className={styles.topBar} style={{ paddingTop: `${getStatusBarHeight() + 16}px` }}>
        <View className={styles.backBtn} onClick={() => Taro.navigateBack()}>
          <Text className={styles.backIcon}>‹</Text>
        </View>
        <Text className={styles.title}>收到的鼓励</Text>
        <View style={{ width: '72px' }} />
      </View>

      <ScrollView scrollY className={styles.scroll}>
        <View className={styles.scrollInner}>
          {received.length === 0 ? (
            <View className={styles.empty}>
              <Text className={styles.emptyIcon}>💌</Text>
              <Text className={styles.emptyTitle}>还没有鼓励</Text>
              <Text className={styles.emptyDesc}>打卡后好友可以给你发送鼓励</Text>
            </View>
          ) : (
            received.map((e) => (
              <View key={e._id} className={`${styles.messageCard} ${!e.read ? styles.unread : ''}`}>
                <Image className={styles.avatar} src={e.fromAvatarUrl} mode="aspectFill" />
                <View className={styles.messageBody}>
                  <View className={styles.messageTop}>
                    <Text className={styles.fromName}>{e.fromNickName}</Text>
                    <Text className={styles.messageDate}>{friendlyDate(e.date)}</Text>
                  </View>
                  <Text className={styles.messageText}>
                    为你的「{e.habitName}」打卡送上 <Text className={styles.emoji}>{e.emoji}</Text>
                  </Text>
                  {e.text ? <Text className={styles.messageComment}>{e.text}</Text> : null}
                </View>
              </View>
            ))
          )}
          <View className={styles.bottomSpace} />
        </View>
      </ScrollView>
    </View>
  )
}
