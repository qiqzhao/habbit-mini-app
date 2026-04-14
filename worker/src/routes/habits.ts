import { Hono } from 'hono'
import { authMiddleware } from '../middleware/auth'
import type { Env } from '../types'

const app = new Hono<Env>()

app.use('*', authMiddleware)

app.get('/', async (c) => {
  const openid = c.get('openid')
  const { results } = await c.env.DB.prepare(
    'SELECT * FROM habits WHERE openid = ? ORDER BY created_at ASC'
  ).bind(openid).all()
  return c.json(results.map(toHabitResponse))
})

app.post('/', async (c) => {
  const openid = c.get('openid')
  const body = await c.req.json()
  const id = crypto.randomUUID()
  const now = new Date().toISOString()

  await c.env.DB.prepare(
    `INSERT INTO habits (id, openid, name, description, icon, color, frequency, target_days, created_at, is_public)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    id, openid, body.name, body.description ?? null, body.icon, body.color,
    body.frequency ?? 'daily', body.targetDays ?? 0, now, body.isPublic === false ? 0 : 1
  ).run()

  const habit = await c.env.DB.prepare('SELECT * FROM habits WHERE id = ?').bind(id).first()
  return c.json(toHabitResponse(habit!), 201)
})

app.patch('/:id', async (c) => {
  const openid = c.get('openid')
  const { id } = c.req.param()
  const body = await c.req.json()

  const colMap: Record<string, string> = {
    name: 'name',
    description: 'description',
    icon: 'icon',
    color: 'color',
    frequency: 'frequency',
    targetDays: 'target_days',
    archivedAt: 'archived_at',
    isPublic: 'is_public',
  }

  const updates: string[] = []
  const values: unknown[] = []
  for (const [key, col] of Object.entries(colMap)) {
    if (body[key] !== undefined) {
      updates.push(`${col} = ?`)
      values.push(key === 'isPublic' ? (body[key] ? 1 : 0) : body[key])
    }
  }
  if (updates.length === 0) return c.json({ ok: true })

  values.push(id, openid)
  await c.env.DB.prepare(
    `UPDATE habits SET ${updates.join(', ')} WHERE id = ? AND openid = ?`
  ).bind(...values).run()

  const habit = await c.env.DB.prepare('SELECT * FROM habits WHERE id = ?').bind(id).first()
  return c.json(toHabitResponse(habit!))
})

app.delete('/:id', async (c) => {
  const openid = c.get('openid')
  const { id } = c.req.param()
  await c.env.DB.prepare('DELETE FROM habits WHERE id = ? AND openid = ?').bind(id, openid).run()
  return c.json({ ok: true })
})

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

export default app
