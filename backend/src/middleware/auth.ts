import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export interface AuthRequest extends Request {
    user?: {
        id: string
        email: string
        role: string
        plan: string
    }
}

export async function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization
    if (!authHeader?.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized' })
    }

    const token = authHeader.split(' ')[1]
    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET || 'qanuni-secret') as {
            id: string; email: string; role: string; plan: string
        }
        req.user = payload
        next()
    } catch {
        return res.status(401).json({ error: 'Invalid or expired token' })
    }
}

export function optionalAuth(req: AuthRequest, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization
    if (!authHeader?.startsWith('Bearer ')) {
        return next()
    }
    const token = authHeader.split(' ')[1]
    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET || 'qanuni-secret') as {
            id: string; email: string; role: string; plan: string
        }
        req.user = payload
    } catch { }
    next()
}
