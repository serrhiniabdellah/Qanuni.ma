import { Router, Response } from 'express'
import { PrismaClient } from '@prisma/client'
import { z } from 'zod'
import { authMiddleware, optionalAuth, AuthRequest } from '../middleware/auth'
import { generateLegalResponse } from '../services/groq.service'
import { retrieveLegalContext } from '../services/rag.service'

const router = Router()
const prisma = new PrismaClient()

// GET /api/chat/conversations
router.get('/conversations', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const conversations = await prisma.conversation.findMany({
            where: { userId: req.user!.id },
            orderBy: { updatedAt: 'desc' },
            take: 50,
            select: { id: true, title: true, createdAt: true, updatedAt: true },
        })
        return res.json(conversations)
    } catch {
        return res.status(500).json({ message: 'Erreur serveur.' })
    }
})

// GET /api/chat/conversations/:id
router.get('/conversations/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        const conv = await prisma.conversation.findFirst({
            where: { id: req.params.id, userId: req.user!.id },
            include: { messages: { orderBy: { createdAt: 'asc' } } },
        })
        if (!conv) return res.status(404).json({ message: 'Conversation introuvable.' })
        return res.json(conv)
    } catch {
        return res.status(500).json({ message: 'Erreur serveur.' })
    }
})

// POST /api/chat/message
const messageSchema = z.object({
    conversationId: z.string().nullable().optional(),
    content: z.string().min(1).max(4000),
})

router.post('/message', optionalAuth, async (req: AuthRequest, res: Response) => {
    try {
        const { conversationId, content } = messageSchema.parse(req.body)

        // Check rate limit for FREE users
        if (req.user?.plan === 'FREE') {
            // Simple monthly limit check (skip for now in demo)
        }

        // Load conversation history
        let history: Array<{ role: 'user' | 'assistant'; content: string }> = []
        let conv = conversationId ? await prisma.conversation.findUnique({
            where: { id: conversationId },
            include: { messages: { orderBy: { createdAt: 'asc' }, take: 20 } },
        }) : null

        if (conv?.messages) {
            history = conv.messages.map((m) => ({
                role: m.role === 'USER' ? 'user' : 'assistant',
                content: m.content,
            }))
        }

        // Retrieve relevant legal context (local RAG)
        const ragContext = retrieveLegalContext(content)

        // Generate AI response
        const { content: aiContent, sources } = await generateLegalResponse(history, content, ragContext || undefined)

        // Save to database if user is authenticated
        let savedConvId = conversationId
        let messageId = 'demo-' + Date.now()

        if (req.user) {
            if (!savedConvId) {
                // Create new conversation
                const title = content.slice(0, 60) + (content.length > 60 ? '…' : '')
                const newConv = await prisma.conversation.create({
                    data: { userId: req.user.id, title },
                })
                savedConvId = newConv.id
            }

            // Save user message + AI response
            await prisma.message.createMany({
                data: [
                    { conversationId: savedConvId!, role: 'USER', content },
                    { conversationId: savedConvId!, role: 'ASSISTANT', content: aiContent, sources: sources as any },
                ],
            })

            // Update conversation updatedAt
            await prisma.conversation.update({
                where: { id: savedConvId! },
                data: {},
            })

            // Award XP for first question / conversation
            await prisma.user.update({
                where: { id: req.user.id },
                data: { xp: { increment: 5 } },
            })

            messageId = 'msg-' + Date.now()
        }

        return res.json({
            content: aiContent,
            sources,
            conversationId: savedConvId,
            messageId,
        })
    } catch (err: any) {
        if (err.name === 'ZodError') return res.status(400).json({ message: 'Données invalides.' })
        console.error(err)
        return res.status(500).json({ message: 'Erreur lors de la génération de la réponse.' })
    }
})

// DELETE /api/chat/conversations/:id
router.delete('/conversations/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
    try {
        await prisma.conversation.deleteMany({
            where: { id: req.params.id, userId: req.user!.id },
        })
        return res.json({ success: true })
    } catch {
        return res.status(500).json({ message: 'Erreur serveur.' })
    }
})

export { router as chatRouter }
