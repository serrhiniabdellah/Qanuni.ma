import { Router, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { PrismaClient } from '@prisma/client'
import { z } from 'zod'
import { authMiddleware, AuthRequest } from '../middleware/auth'

const router = Router()
const prisma = new PrismaClient()
const JWT_SECRET = process.env.JWT_SECRET || 'qanuni-secret'

const registerSchema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(8),
    role: z.enum(['CITIZEN', 'STUDENT', 'ENTREPRENEUR']).optional(),
})

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
})

function signToken(user: { id: string; email: string; role: string; plan: string }) {
    return jwt.sign(
        { id: user.id, email: user.email, role: user.role, plan: user.plan },
        JWT_SECRET,
        { expiresIn: '30d' }
    )
}

// POST /api/auth/register
router.post('/register', async (req, res: Response) => {
    try {
        const data = registerSchema.parse(req.body)
        const existing = await prisma.user.findUnique({ where: { email: data.email } })
        if (existing) {
            return res.status(409).json({ message: 'Un compte avec cet email existe déjà.' })
        }
        const passwordHash = await bcrypt.hash(data.password, 12)
        const user = await prisma.user.create({
            data: {
                name: data.name,
                email: data.email,
                passwordHash,
                role: (data.role as any) || 'CITIZEN',
            },
            select: { id: true, name: true, email: true, role: true, plan: true, xp: true, streak: true },
        })
        const token = signToken(user)
        return res.status(201).json({ token, user })
    } catch (err: any) {
        if (err.name === 'ZodError') return res.status(400).json({ message: 'Données invalides.', errors: err.errors })
        console.error(err)
        return res.status(500).json({ message: 'Erreur serveur.' })
    }
})

// POST /api/auth/login
router.post('/login', async (req, res: Response) => {
    try {
        const data = loginSchema.parse(req.body)
        const user = await prisma.user.findUnique({ where: { email: data.email } })
        if (!user) return res.status(401).json({ message: 'Email ou mot de passe incorrect.' })

        const valid = await bcrypt.compare(data.password, user.passwordHash)
        if (!valid) return res.status(401).json({ message: 'Email ou mot de passe incorrect.' })

        // Update last active
        await prisma.user.update({ where: { id: user.id }, data: { lastActive: new Date() } })

        const token = signToken(user)
        const { passwordHash, ...userOut } = user
        return res.json({ token, user: userOut })
    } catch (err: any) {
        if (err.name === 'ZodError') return res.status(400).json({ message: 'Données invalides.' })
        return res.status(500).json({ message: 'Erreur serveur.' })
    }
})

// GET /api/auth/me
router.get('/me', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user!.id },
            select: { id: true, name: true, email: true, role: true, plan: true, xp: true, streak: true, lastActive: true },
        })
        if (!user) return res.status(404).json({ message: 'Utilisateur introuvable.' })
        return res.json(user)
    } catch {
        return res.status(500).json({ message: 'Erreur serveur.' })
    }
})

export { router as authRouter }
