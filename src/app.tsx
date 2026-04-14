import { useEffect } from 'react'
import { useUserStore } from './store/userStore'
import { useHabitStore } from './store/habitStore'
import { useCheckInStore } from './store/checkinStore'
import './app.scss'

function App({ children }: { children: React.ReactNode }) {
  const { loadFromCache, login } = useUserStore()
  const { load: loadHabits } = useHabitStore()
  const { load: loadCheckIns } = useCheckInStore()

  useEffect(() => {
    // 1. 从本地缓存恢复用户（避免闪屏）
    loadFromCache()

    // 2. 立即加载本地数据
    loadHabits()
    loadCheckIns()

    // 3. 静默登录，成功后从云端拉取最新数据
    login().then((success) => {
      if (success) {
        loadHabits()
        loadCheckIns()
      }
    })
  }, [])

  return children
}

export default App
