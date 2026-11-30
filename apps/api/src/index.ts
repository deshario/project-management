import express from 'express'
import cors from 'cors'
import { connectDB, disconnectDB } from './config/db.js'
import { authRouter } from './features/auth/auth.routes.js'
import { projectRouter } from './features/projects/project.routes.js'
import { taskRouter } from './features/tasks/task.routes.js'
import { commentRouter } from './features/comments/comment.routes.js'
import { epicRouter } from './features/epics/epic.routes.js'
import { sprintRouter } from './features/sprints/sprint.routes.js'

const app = express()
app.use(cors())
app.use(express.json())

app.get('/', (_req, res) => {
  res.json({ time: new Date().toISOString() })
})

app.use('/api/auth', authRouter)
app.use('/api/projects', projectRouter)
app.use('/api/tasks', taskRouter)
app.use('/api/comments', commentRouter)
app.use('/api/epics', epicRouter)
app.use('/api/sprints', sprintRouter)

await connectDB(process.env.MONGODB_URI!)

const server = app.listen(Number(process.env.PORT), () =>
  console.log(`API running on http://localhost:${process.env.PORT}`),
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
