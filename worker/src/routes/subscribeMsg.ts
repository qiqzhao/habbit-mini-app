import { Hono } from 'hono'
import { authMiddleware } from '../middleware/auth'
import type { Env } from '../types'

const app = new Hono<Env>()

app.use('*', authMiddleware)

// 预留接口：订阅消息需要企业认证小程序
// 配置完 templateId 后在此实现微信订阅消息推送
app.post('/', async (_c) => {
  return Response.json({ success: false, error: 'not_implemented' }, { status: 501 })
})

export default app
