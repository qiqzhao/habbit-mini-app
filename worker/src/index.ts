import { Hono } from 'hono'
import { cors } from 'hono/cors'
import type { Env } from './types'
import authRoute from './routes/auth'
import usersRoute from './routes/users'
import habitsRoute from './routes/habits'
import checkinsRoute from './routes/checkins'
import friendsRoute from './routes/friends'
import encouragementsRoute from './routes/encouragements'
import subscribeMsgRoute from './routes/subscribeMsg'

const app = new Hono<Env>()

app.use('*', cors())

app.route('/api/auth', authRoute)
app.route('/api/users', usersRoute)
app.route('/api/habits', habitsRoute)
app.route('/api/checkins', checkinsRoute)
app.route('/api/friends', friendsRoute)
app.route('/api/encouragements', encouragementsRoute)
app.route('/api/subscribe-msg', subscribeMsgRoute)

export default app
