import { Router, Response } from 'express'
import { PrismaClient } from '@prisma/client'
import { authMiddleware, AuthRequest } from '../middleware/auth'

const router = Router()
const prisma = new PrismaClient()

// GET /api/education/modules
router.get('/modules', async (_req, res: Response) => {
    try {
        const modules = await prisma.legalModule.findMany({
            include: {
                _count: { select: { lessons: true, quizzes: true } },
            },
            orderBy: { createdAt: 'asc' },
        })
        return res.json(modules)
    } catch {
        return res.status(500).json({ message: 'Erreur serveur.' })
    }
})

// GET /api/education/modules/:id
router.get('/modules/:id', async (req, res: Response) => {
    try {
        const mod = await prisma.legalModule.findUnique({
            where: { id: req.params.id },
            include: {
                lessons: { orderBy: { order: 'asc' } },
                quizzes: true,
            },
        })
        if (!mod) return res.status(404).json({ message: 'Module introuvable.' })
        return res.json(mod)
    } catch {
        return res.status(500).json({ message: 'Erreur serveur.' })
    }
})

// POST /api/education/modules/:id/quiz — submit quiz answers
router.post('/modules/:id/quiz', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const { answers } = req.body as { answers: number[] }
        const mod = await prisma.legalModule.findUnique({
            where: { id: req.params.id },
            include: { quizzes: true },
        })
        if (!mod) return res.status(404).json({ message: 'Module introuvable.' })

        let correct = 0
        let xpEarned = 0
        mod.quizzes.forEach((q, i) => {
            if (answers[i] === q.answer) {
                correct++
                xpEarned += q.xpReward
            }
        })

        const score = mod.quizzes.length > 0 ? Math.round((correct / mod.quizzes.length) * 100) : 0
        const completed = score >= 60

        // Update or create progress
        await prisma.userProgress.upsert({
            where: { userId_moduleId: { userId: req.user!.id, moduleId: mod.id } },
            update: { score, completed, xpEarned },
            create: { userId: req.user!.id, moduleId: mod.id, score, completed, xpEarned },
        })

        // Award XP to user
        if (xpEarned > 0) {
            await prisma.user.update({
                where: { id: req.user!.id },
                data: { xp: { increment: xpEarned } },
            })
        }

        return res.json({ score, correct, total: mod.quizzes.length, xpEarned, completed })
    } catch {
        return res.status(500).json({ message: 'Erreur serveur.' })
    }
})

// GET /api/education/progress
router.get('/progress', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const progress = await prisma.userProgress.findMany({
            where: { userId: req.user!.id },
            include: { module: { select: { title: true, category: true } } },
        })
        return res.json(progress)
    } catch {
        return res.status(500).json({ message: 'Erreur serveur.' })
    }
})

// GET /api/education/leaderboard
router.get('/leaderboard', async (_req, res: Response) => {
    try {
        const users = await prisma.user.findMany({
            orderBy: { xp: 'desc' },
            take: 10,
            select: { id: true, name: true, xp: true, role: true },
        })
        return res.json(users)
    } catch {
        return res.status(500).json({ message: 'Erreur serveur.' })
    }
})

export { router as educationRouter }
