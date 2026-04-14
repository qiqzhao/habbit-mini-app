import { Hono } from 'hono'
import { authMiddleware } from '../middleware/auth'
import type { Env } from '../types'

const app = new Hono<Env>()

app.use('*', authMiddleware)

// GET /api/encouragements — 收到的鼓励列表
app.get('/', async (c) => {
  const openid = c.get('openid')
  const { results } = await c.env.DB.prepare(
    `SELECT * FROM encouragements WHERE to_id = ? ORDER BY created_at DESC LIMIT 50`
  ).bind(openid).all()
  return c.json(results.map(toEncouragementResponse))
})

// POST /api/encouragements — 发送鼓励
app.post('/', async (c) => {
  const openid = c.get('openid')
  const { toOpenid, habitId, habitName, date, emoji, text } = await c.req.json()

  // 验证是好友关系
  const friendship = await c.env.DB.prepare(
    `SELECT id FROM friendships WHERE status = 'accepted'
     AND ((from_id = ? AND to_id = ?) OR (from_id = ? AND to_id = ?))`
  ).bind(openid, toOpenid, toOpenid, openid).first()
  if (!friendship) return c.json({ success: false, error: 'not_friends' }, 403)

  // 每天每个习惯只能发一次
  const duplicate = await c.env.DB.prepare(
    `SELECT id FROM encouragements WHERE from_id = ? AND to_id = ? AND habit_id = ? AND date = ?`
  ).bind(openid, toOpenid, habitId, date).first()
  if (duplicate) return c.json({ success: false, error: 'already_sent' }, 409)

  const sender = await c.env.DB.prepare('SELECT * FROM users WHERE openid = ?').bind(openid).first()

  const id = crypto.randomUUID()
  await c.env.DB.prepare(
    `INSERT INTO encouragements
     (id, from_id, from_nick_name, from_avatar_url, to_id, habit_id, habit_name, date, emoji, text, created_at, is_read)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`
  ).bind(
    id, openid,
    sender?.['nick_name'] ?? '好友',
    sender?.['avatar_url'] ?? '',
    toOpenid, habitId, habitName, date, emoji, text ?? null,
    new Date().toISOString()
  ).run()

  return c.json({ success: true, id })
})

// PATCH /api/encouragements/read — 全部标为已读
app.patch('/read', async (c) => {
  const openid = c.get('openid')
  await c.env.DB.prepare(
    `UPDATE encouragements SET is_read = 1 WHERE to_id = ? AND is_read = 0`
  ).bind(openid).run()
  return c.json({ ok: true })
})

function toEncouragementResponse(row: Record<string, unknown>) {
  return {
    _id: row['id'],
    fromId: row['from_id'],
    fromNickName: row['from_nick_name'],
    fromAvatarUrl: row['from_avatar_url'],
    toId: row['to_id'],
    habitId: row['habit_id'],
    habitName: row['habit_name'],
    date: row['date'],
    emoji: row['emoji'],
    text: row['text'],
    createdAt: row['created_at'],
    read: row['is_read'] === 1,
  }
}

export default app
