import { Router, Response } from 'express'
import { PrismaClient, DocumentType } from '@prisma/client'
import { z } from 'zod'
import { authMiddleware, AuthRequest } from '../middleware/auth'
import { generatePDF } from '../services/pdf.service'

const router = Router()
const prisma = new PrismaClient()

const generateSchema = z.object({
    type: z.enum(['CONTRAT_BAIL', 'MISE_EN_DEMEURE', 'LETTRE_RECLAMATION', 'CONTRAT_TRAVAIL', 'STATUTS_SARL']),
    data: z.record(z.string()),
})

// POST /api/documents/generate
router.post('/generate', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const { type, data } = generateSchema.parse(req.body)

        // Generate PDF in memory
        const pdfBuffer = await generatePDF(type, data)
        const pdfBase64 = pdfBuffer.toString('base64')

        const doc = await prisma.document.create({
            data: {
                userId: req.user!.id,
                type: type as DocumentType,
                content: data,
            },
        })

        return res.json({
            id: doc.id,
            pdfBase64,
            message: 'Document généré avec succès.',
        })
    } catch (err: any) {
        if (err.name === 'ZodError') return res.status(400).json({ message: 'Données invalides.' })
        console.error(err)
        return res.status(500).json({ message: 'Erreur lors de la génération du document.' })
    }
})

// GET /api/documents
router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const documents = await prisma.document.findMany({
            where: { userId: req.user!.id },
            orderBy: { createdAt: 'desc' },
            take: 20,
        })
        return res.json(documents)
    } catch {
        return res.status(500).json({ message: 'Erreur serveur.' })
    }
})

export { router as documentsRouter }
