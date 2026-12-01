import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import { connectDB, disconnectDB } from './config/db.js'
import { env } from './config/env.js'
import { authRouter } from './features/auth/auth.routes.js'

const app = express()
app.use(cors())
app.use(express.json())
app.use(cookieParser())

app.get('/', (_req, res) => {
  res.json({ time: new Date().toISOString() })
})

app.use('/api/auth', authRouter)

await connectDB(env.MONGODB_URI)

const server = app.listen(env.PORT, () =>
  console.log(`API running on http://localhost:${env.PORT}`),
)

function shutdown(signal: string) {
  console.log(`${signal} received, shutting down`)
  server.close(async () => {
    await disconnectDB()
    process.exit(0)
  })
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
