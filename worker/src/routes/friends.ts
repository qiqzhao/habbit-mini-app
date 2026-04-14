import { Hono } from 'hono'
import { authMiddleware } from '../middleware/auth'
import type { Env } from '../types'

const app = new Hono<Env>()

app.use('*', authMiddleware)

// GET /api/friends — 所有好友关系（accepted + pending）
app.get('/', async (c) => {
  const openid = c.get('openid')

  const { results } = await c.env.DB.prepare(
    `SELECT * FROM friendships WHERE from_id = ? OR to_id = ? ORDER BY created_at DESC`
  ).bind(openid, openid).all()

  const otherIds = [...new Set(results.map((f) =>
    (f['from_id'] as string) === openid ? (f['to_id'] as string) : (f['from_id'] as string)
  ))]

  let usersMap: Record<string, unknown> = {}
  if (otherIds.length > 0) {
    const placeholders = otherIds.map(() => '?').join(',')
    const { results: users } = await c.env.DB.prepare(
      `SELECT * FROM users WHERE openid IN (${placeholders})`
    ).bind(...otherIds).all()
    users.forEach((u) => { usersMap[u['openid'] as string] = toUserResponse(u) })
  }

  return c.json(results.map((f) => ({
    _id: f['id'],
    fromId: f['from_id'],
    toId: f['to_id'],
    status: f['status'],
    createdAt: f['created_at'],
    respondedAt: f['responded_at'] ?? undefined,
    otherUser: usersMap[(f['from_id'] as string) === openid ? (f['to_id'] as string) : (f['from_id'] as string)],
  })))
})

// GET /api/friends/feed — 好友当日习惯和打卡
app.get('/feed', async (c) => {
  const openid = c.get('openid')
  const friendOpenid = c.req.query('friendOpenid')
  const date = c.req.query('date') ?? new Date().toISOString().slice(0, 10)

  if (!friendOpenid) return c.json({ error: 'missing_friendOpenid' }, 400)

  const friendship = await c.env.DB.prepare(
    `SELECT id FROM friendships WHERE status = 'accepted'
     AND ((from_id = ? AND to_id = ?) OR (from_id = ? AND to_id = ?))`
  ).bind(openid, friendOpenid, friendOpenid, openid).first()
  if (!friendship) return c.json({ error: 'not_friends' }, 403)

  const user = await c.env.DB.prepare('SELECT * FROM users WHERE openid = ?').bind(friendOpenid).first()

  const { results: habits } = await c.env.DB.prepare(
    `SELECT * FROM habits WHERE openid = ? AND is_public = 1 AND archived_at IS NULL ORDER BY created_at ASC`
  ).bind(friendOpenid).all()

  const habitIds = habits.map((h) => h['id'] as string)
  let checkins: Record<string, unknown>[] = []
  if (habitIds.length > 0) {
    const placeholders = habitIds.map(() => '?').join(',')
    const { results } = await c.env.DB.prepare(
      `SELECT * FROM checkins WHERE openid = ? AND date = ? AND habit_id IN (${placeholders})`
    ).bind(friendOpenid, date, ...habitIds).all()
    checkins = results
  }

  return c.json({
    success: true,
    user: user ? toUserResponse(user) : null,
    habits: habits.map(toHabitResponse),
    checkins: checkins.map(toCheckinResponse),
  })
})

// POST /api/friends/request — 发起好友申请
app.post('/request', async (c) => {
  const openid = c.get('openid')
  const { toOpenid } = await c.req.json()

  if (!toOpenid || toOpenid === openid) {
    return c.json({ success: false, error: 'invalid_target' }, 400)
  }

  const target = await c.env.DB.prepare('SELECT openid FROM users WHERE openid = ?').bind(toOpenid).first()
  if (!target) return c.json({ success: false, error: 'user_not_found' }, 404)

  const existing = await c.env.DB.prepare(
    `SELECT id FROM friendships WHERE (from_id = ? AND to_id = ?) OR (from_id = ? AND to_id = ?)`
  ).bind(openid, toOpenid, toOpenid, openid).first()
  if (existing) return c.json({ success: false, error: 'already_exists' }, 409)

  const id = crypto.randomUUID()
  await c.env.DB.prepare(
    `INSERT INTO friendships (id, from_id, to_id, status, created_at) VALUES (?, ?, ?, 'pending', ?)`
  ).bind(id, openid, toOpenid, new Date().toISOString()).run()

  return c.json({ success: true, friendshipId: id })
})

// POST /api/friends/respond — 接受或拒绝好友申请
app.post('/respond', async (c) => {
  const openid = c.get('openid')
  const { friendshipId, action } = await c.req.json()

  const friendship = await c.env.DB.prepare('SELECT * FROM friendships WHERE id = ?').bind(friendshipId).first()
  if (!friendship) return c.json({ success: false, error: 'not_found' }, 404)
  if ((friendship['to_id'] as string) !== openid) return c.json({ success: false, error: 'forbidden' }, 403)
  if ((friendship['status'] as string) !== 'pending') return c.json({ success: false, error: 'already_responded' }, 409)

  const status = action === 'accept' ? 'accepted' : 'declined'
  await c.env.DB.prepare(
    `UPDATE friendships SET status = ?, responded_at = ? WHERE id = ?`
  ).bind(status, new Date().toISOString(), friendshipId).run()

  return c.json({ success: true })
})

// DELETE /api/friends/:id — 删除好友
app.delete('/:id', async (c) => {
  const openid = c.get('openid')
  const { id } = c.req.param()
  await c.env.DB.prepare(
    `DELETE FROM friendships WHERE id = ? AND (from_id = ? OR to_id = ?)`
  ).bind(id, openid, openid).run()
  return c.json({ ok: true })
})

function toUserResponse(row: Record<string, unknown>) {
  return {
    _openid: row['openid'],
    nickName: row['nick_name'],
    avatarUrl: row['avatar_url'],
    createdAt: row['created_at'],
  }
}

function toHabitResponse(row: Record<string, unknown>) {
  return {
    id: row['id'],
    name: row['name'],
    description: row['description'],
    icon: row['icon'],
    color: row['color'],
    frequency: row['frequency'],
    targetDays: row['target_days'],
    createdAt: row['created_at'],
    archivedAt: row['archived_at'] ?? undefined,
    isPublic: row['is_public'] === 1,
  }
}

function toCheckinResponse(row: Record<string, unknown>) {
  return { id: row['id'], habitId: row['habit_id'], date: row['date'], createdAt: row['created_at'] }
}

export default app
