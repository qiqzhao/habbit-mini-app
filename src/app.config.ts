export default defineAppConfig({
  pages: [
    'pages/index/index',
    'pages/stats/index',
    'pages/friends/index/index',
    'pages/friends/feed/index',
    'pages/friends/add/index',
    'pages/friends/profile/index',
    'pages/messages/index/index',
    'pages/habit/create/index',
    'pages/habit/detail/index',
    'pages/feedback/index/index',
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#ffffff',
    navigationBarTitleText: '习惯养成',
    navigationBarTextStyle: 'black',
    backgroundColor: '#f5f5fa',
  },
  tabBar: {
    color: '#9ca3af',
    selectedColor: '#6c63ff',
    backgroundColor: '#ffffff',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/index/index',
        text: '今日',
        iconPath: 'assets/tab-today.png',
        selectedIconPath: 'assets/tab-today-active.png',
      },
      {
        pagePath: 'pages/friends/feed/index',
        text: '好友',
        iconPath: 'assets/tab-friends.png',
        selectedIconPath: 'assets/tab-friends-active.png',
      },
      {
        pagePath: 'pages/stats/index',
        text: '统计',
        iconPath: 'assets/tab-stats.png',
        selectedIconPath: 'assets/tab-stats-active.png',
      },
    ],
  },
})
