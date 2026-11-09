import express from 'express'
import cors from 'cors'

const app = express()
app.use(cors())
app.use(express.json())

app.get('/', (_req, res) => {
  res.json({ time: new Date().toISOString() })
})

const PORT = Number(process.env.PORT)
if (!PORT) {
  console.error('Missing PORT in .env')
  process.exit(1)
}
app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`))
