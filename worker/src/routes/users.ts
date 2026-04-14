import { Hono } from 'hono'
import { authMiddleware } from '../middleware/auth'
import type { Env } from '../types'

const app = new Hono<Env>()

app.use('*', authMiddleware)

app.get('/me', async (c) => {
  const openid = c.get('openid')
  const user = await c.env.DB.prepare('SELECT * FROM users WHERE openid = ?').bind(openid).first()
  if (!user) return c.json({ error: 'not_found' }, 404)
  return c.json(toUserResponse(user))
})

app.patch('/me', async (c) => {
  const openid = c.get('openid')
  const { nickName, avatarUrl } = await c.req.json()

  const updates: string[] = []
  const values: unknown[] = []
  if (nickName !== undefined) { updates.push('nick_name = ?'); values.push(nickName) }
  if (avatarUrl !== undefined) { updates.push('avatar_url = ?'); values.push(avatarUrl) }
  if (updates.length === 0) return c.json({ ok: true })

  values.push(openid)
  await c.env.DB.prepare(`UPDATE users SET ${updates.join(', ')} WHERE openid = ?`)
    .bind(...values).run()

  const user = await c.env.DB.prepare('SELECT * FROM users WHERE openid = ?').bind(openid).first()
  return c.json(toUserResponse(user!))
})

function toUserResponse(row: Record<string, unknown>) {
  return {
    _openid: row['openid'],
    nickName: row['nick_name'],
    avatarUrl: row['avatar_url'],
    createdAt: row['created_at'],
    lastLoginAt: row['last_login_at'],
  }
}

export default app
