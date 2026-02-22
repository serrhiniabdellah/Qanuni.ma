import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import dotenv from 'dotenv'
import { authRouter } from './routes/auth'
import { chatRouter } from './routes/chat'
import { educationRouter } from './routes/education'
import { documentsRouter } from './routes/documents'
import { lawyersRouter } from './routes/lawyers'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 4000

// Middleware
app.use(helmet())
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
}))
app.use(morgan('dev'))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// Health check
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// API Routes
app.use('/api/auth', authRouter)
app.use('/api/chat', chatRouter)
app.use('/api/education', educationRouter)
app.use('/api/documents', documentsRouter)
app.use('/api/lawyers', lawyersRouter)

// 404
app.use((_req, res) => {
    res.status(404).json({ error: 'Route not found' })
})

// Global error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err.stack)
    res.status(500).json({ error: 'Internal server error', message: err.message })
})

app.listen(PORT, () => {
    console.log(`🚀 Qanuni.ma API running on http://localhost:${PORT}`)
    console.log(`📚 RAG: Local knowledge base enabled (droit marocain)`)
    console.log(`🤖 Groq: ${process.env.GROQ_API_KEY ? 'Connected' : 'Demo mode (no Groq key)'}`)
})

export default app
