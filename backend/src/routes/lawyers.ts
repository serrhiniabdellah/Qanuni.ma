import { Router, Response } from 'express'
import { PrismaClient } from '@prisma/client'

const router = Router()
const prisma = new PrismaClient()

// GET /api/lawyers?city=&specialty=&q=
router.get('/', async (req, res: Response) => {
    try {
        const { city, specialty, q } = req.query as Record<string, string>

        const where: any = {}
        if (city) where.city = { equals: city, mode: 'insensitive' }
        if (specialty) where.specialties = { has: specialty }
        if (q) {
            where.OR = [
                { name: { contains: q, mode: 'insensitive' } },
                { city: { contains: q, mode: 'insensitive' } },
                { specialties: { has: q } },
            ]
        }

        const lawyers = await prisma.lawyer.findMany({
            where,
            orderBy: [{ verified: 'desc' }, { rating: 'desc' }],
        })
        return res.json(lawyers)
    } catch {
        return res.status(500).json({ message: 'Erreur serveur.' })
    }
})

// GET /api/lawyers/:id
router.get('/:id', async (req, res: Response) => {
    try {
        const lawyer = await prisma.lawyer.findUnique({ where: { id: req.params.id } })
        if (!lawyer) return res.status(404).json({ message: 'Avocat introuvable.' })
        return res.json(lawyer)
    } catch {
        return res.status(500).json({ message: 'Erreur serveur.' })
    }
})

export { router as lawyersRouter }
