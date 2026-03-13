import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const addTossSchema = z.object({
    result: z.enum(['A', 'B']),
    winner: z.string(),
})

interface MappedTossHistory {
    id: string;
    result: string;
    winner: string;
    createdAt: Date;
}

// GET: Fetch history
export async function GET(request: NextRequest) {
    const token = request.cookies.get('session_token')?.value

    if (!token) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payload = verifyToken(token)
    if (!payload) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        // Cast prisma to any to avoid type errors if client generation lags
        const prismaAny = prisma as any

        const history = await prismaAny.tossHistory.findMany({
            where: { userId: payload.userId },
            orderBy: { createdAt: 'desc' },
            take: 50,
        })

        // Map to frontend format
        const formatted = history.map((h: MappedTossHistory) => ({
            id: h.id,
            result: h.result,
            winner: h.winner,
            timestamp: h.createdAt
        }))

        return NextResponse.json(formatted)
    } catch (error) {
        console.error('Failed to fetch history:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}

// POST: Add new toss
export async function POST(request: NextRequest) {
    const token = request.cookies.get('session_token')?.value

    if (!token) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const payload = verifyToken(token)
    if (!payload) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const body = await request.json()
        const validated = addTossSchema.parse(body)

        const prismaAny = prisma as any
        const toss = await prismaAny.tossHistory.create({
            data: {
                userId: payload.userId,
                result: validated.result,
                winner: validated.winner,
            },
        })

        return NextResponse.json({
            id: toss.id,
            result: toss.result,
            winner: toss.winner,
            timestamp: toss.createdAt
        }, { status: 201 })
    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json({ error: 'Validation error' }, { status: 400 })
        }
        console.error('Failed to save toss:', error)
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
