import Taro from '@tarojs/taro'

let cached: number | null = null

/** 获取状态栏高度（px），结果缓存避免重复调用 */
export function getStatusBarHeight(): number {
  if (cached !== null) return cached
  try {
    const { statusBarHeight } = Taro.getSystemInfoSync()
    cached = statusBarHeight ?? 44
  } catch {
    cached = 44
  }
  return cached
}
