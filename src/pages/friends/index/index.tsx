import { useEffect } from 'react'
import { View, Text, Image, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useFriendStore } from '@/store/friendStore'
import { useUserStore } from '@/store/userStore'
import styles from './index.module.scss'

export default function FriendList() {
  const { user } = useUserStore()
  const { friends, pendingReceived, loading, loadFriends, respondFriend, deleteFriend } = useFriendStore()

  useEffect(() => { loadFriends() }, [])
  Taro.useDidShow(() => { loadFriends() })

  if (!user) {
    return (
      <View className={styles.page}>
        <View className={styles.loginTip}>
          <Text className={styles.loginIcon}>👥</Text>
          <Text className={styles.loginTitle}>登录后添加好友</Text>
          <View className={styles.loginBtn} onClick={() => useUserStore.getState().login()}>
            <Text className={styles.loginBtnText}>微信登录</Text>
          </View>
        </View>
      </View>
    )
  }

  const handleDelete = (f: typeof friends[0]) => {
    Taro.showModal({
      title: '删除好友',
      content: `确定删除好友「${f.otherUser?.nickName}」？`,
      success: (res) => { if (res.confirm) deleteFriend(f._id) },
    })
  }

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.title}>好友</Text>
        <View className={styles.addBtn} onClick={() => Taro.navigateTo({ url: '/pages/friends/add/index' })}>
          <Text className={styles.addIcon}>+</Text>
        </View>
      </View>

      <ScrollView scrollY className={styles.scroll}>
        <View className={styles.scrollInner}>

          {/* 待处理好友请求 */}
          {pendingReceived.length > 0 && (
            <View className={styles.section}>
              <Text className={styles.sectionTitle}>好友请求 ({pendingReceived.length})</Text>
              {pendingReceived.map((f) => (
                <View key={f._id} className={styles.requestCard}>
                  <Image className={styles.avatar} src={f.otherUser?.avatarUrl || ''} mode="aspectFill" />
                  <Text className={styles.requestName}>{f.otherUser?.nickName || '未知用户'}</Text>
                  <View className={styles.requestActions}>
                    <View className={`${styles.requestBtn} ${styles.acceptBtn}`}
                      onClick={() => respondFriend(f._id, 'accept')}>
                      <Text className={styles.acceptText}>同意</Text>
                    </View>
                    <View className={`${styles.requestBtn} ${styles.declineBtn}`}
                      onClick={() => respondFriend(f._id, 'decline')}>
                      <Text className={styles.declineText}>拒绝</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 好友列表 */}
          <View className={styles.section}>
            <Text className={styles.sectionTitle}>我的好友 ({friends.length})</Text>
            {friends.length === 0 ? (
              <View className={styles.empty}>
                <Text className={styles.emptyIcon}>🌱</Text>
                <Text className={styles.emptyText}>还没有好友，邀请朋友一起养成好习惯吧</Text>
                <View className={styles.inviteBtn}
                  onClick={() => Taro.navigateTo({ url: '/pages/friends/add/index' })}>
                  <Text className={styles.inviteBtnText}>邀请好友</Text>
                </View>
              </View>
            ) : (
              friends.map((f) => (
                <View key={f._id} className={styles.friendCard}
                  onClick={() => Taro.navigateTo({ url: `/pages/friends/profile/index?openid=${f.otherUser?._openid}` })}>
                  <Image className={styles.avatar} src={f.otherUser?.avatarUrl || ''} mode="aspectFill" />
                  <View className={styles.friendInfo}>
                    <Text className={styles.friendName}>{f.otherUser?.nickName || '未知用户'}</Text>
                    <Text className={styles.friendSub}>点击查看动态</Text>
                  </View>
                  <View className={styles.friendMore} onClick={(e) => { e.stopPropagation(); handleDelete(f) }}>
                    <Text className={styles.friendMoreDot}>···</Text>
                  </View>
                </View>
              ))
            )}
          </View>

          <View className={styles.bottomSpace} />
        </View>
      </ScrollView>
    </View>
  )
}
