import Taro from '@tarojs/taro'

// 部署 Worker 后将此处替换为实际 URL
export const API_BASE_URL = 'https://habbit-api.habbit.workers.dev'

const TOKEN_KEY = 'jwt_token'

export function getToken(): string {
  try { return (Taro.getStorageSync(TOKEN_KEY) as string) ?? '' } catch { return '' }
}

export function setToken(token: string) {
  try { Taro.setStorageSync(TOKEN_KEY, token) } catch {}
}

export function clearToken() {
  try { Taro.removeStorageSync(TOKEN_KEY) } catch {}
}

export async function request<T>(
  method: string,
  path: string,
  body?: object
): Promise<T | null> {
  const token = getToken()
  try {
    const res = await Taro.request({
      url: `${API_BASE_URL}${path}`,
      method: method as 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
      data: body,
      header: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
    if (res.statusCode >= 400) {
      console.warn(`[API] ${method} ${path} → ${res.statusCode}`, res.data)
      return null
    }
    return res.data as T
  } catch (e) {
    console.error(`[API] ${method} ${path} failed`, e)
    return null
  }
}
