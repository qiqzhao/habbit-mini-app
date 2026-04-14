import { Hono } from 'hono'
import { authMiddleware } from '../middleware/auth'
import type { Env } from '../types'

const app = new Hono<Env>()

app.use('*', authMiddleware)

app.get('/', async (c) => {
  const openid = c.get('openid')
  const since = c.req.query('since') ?? (() => {
    const d = new Date()
    d.setDate(d.getDate() - 90)
    return d.toISOString().slice(0, 10)
  })()

  const { results } = await c.env.DB.prepare(
    'SELECT * FROM checkins WHERE openid = ? AND date >= ? ORDER BY date DESC LIMIT 1000'
  ).bind(openid, since).all()

  return c.json(results.map(toCheckinResponse))
})

app.post('/', async (c) => {
  const openid = c.get('openid')
  const { habitId, date } = await c.req.json()

  // 已打卡则直接返回
  const existing = await c.env.DB.prepare(
    'SELECT * FROM checkins WHERE openid = ? AND habit_id = ? AND date = ?'
  ).bind(openid, habitId, date).first()
  if (existing) return c.json(toCheckinResponse(existing))

  const id = crypto.randomUUID()
  const now = new Date().toISOString()
  await c.env.DB.prepare(
    'INSERT INTO checkins (id, openid, habit_id, date, created_at) VALUES (?, ?, ?, ?, ?)'
  ).bind(id, openid, habitId, date, now).run()

  const checkin = await c.env.DB.prepare('SELECT * FROM checkins WHERE id = ?').bind(id).first()
  return c.json(toCheckinResponse(checkin!), 201)
})

app.delete('/:id', async (c) => {
  const openid = c.get('openid')
  const { id } = c.req.param()
  await c.env.DB.prepare('DELETE FROM checkins WHERE id = ? AND openid = ?').bind(id, openid).run()
  return c.json({ ok: true })
})

function toCheckinResponse(row: Record<string, unknown>) {
  return {
    id: row['id'],
    habitId: row['habit_id'],
    date: row['date'],
    createdAt: row['created_at'],
  }
}

export default app
