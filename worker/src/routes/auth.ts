import { Hono } from 'hono'
import { sign } from 'hono/jwt'
import type { Env } from '../types'

const app = new Hono<Env>()

app.post('/login', async (c) => {
  const { code, nickName = '习惯达人', avatarUrl = '' } = await c.req.json()

  if (!code) {
    return c.json({ error: 'missing_code' }, 400)
  }

  // 用 code 换取 openid
  const wxRes = await fetch(
    `https://api.weixin.qq.com/sns/jscode2session?appid=${c.env.WX_APPID}&secret=${c.env.WX_SECRET}&js_code=${code}&grant_type=authorization_code`
  )
  const wxData = await wxRes.json() as { openid?: string; errcode?: number; errmsg?: string }

  if (!wxData.openid) {
    console.error('[auth/login] wx error', wxData)
    return c.json({ error: 'wx_login_failed', detail: wxData.errmsg }, 401)
  }

  const { openid } = wxData
  const now = new Date().toISOString()

  // Upsert 用户
  const existing = await c.env.DB.prepare(
    'SELECT * FROM users WHERE openid = ?'
  ).bind(openid).first()

  let user: Record<string, unknown>
  if (existing) {
    await c.env.DB.prepare(
      'UPDATE users SET last_login_at = ? WHERE openid = ?'
    ).bind(now, openid).run()
    user = { ...existing, last_login_at: now }
  } else {
    await c.env.DB.prepare(
      'INSERT INTO users (openid, nick_name, avatar_url, created_at, last_login_at) VALUES (?, ?, ?, ?, ?)'
    ).bind(openid, nickName, avatarUrl, now, now).run()
    user = { openid, nick_name: nickName, avatar_url: avatarUrl, created_at: now, last_login_at: now }
  }

  // 签发 JWT（7 天有效）
  const token = await sign(
    { openid, exp: Math.floor(Date.now() / 1000) + 7 * 24 * 3600 },
    c.env.JWT_SECRET
  )

  return c.json({ token, user: toUserResponse(user) })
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
