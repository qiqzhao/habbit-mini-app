import { createMiddleware } from 'hono/factory'
import { verify } from 'hono/jwt'
import type { Env } from '../types'

export const authMiddleware = createMiddleware<Env>(async (c, next) => {
  const auth = c.req.header('Authorization')
  if (!auth?.startsWith('Bearer ')) {
    return c.json({ error: 'unauthorized' }, 401)
  }
  const token = auth.slice(7)
  try {
    const payload = await verify(token, c.env.JWT_SECRET)
    c.set('openid', payload['openid'] as string)
    await next()
  } catch {
    return c.json({ error: 'invalid_token' }, 401)
  }
})
