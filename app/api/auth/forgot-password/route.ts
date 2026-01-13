import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { generateOtp, hashOtp, getOtpExpiry } from '@/lib/otp'
import { sendPasswordResetOtp } from '@/lib/email'
import { checkResetRateLimit } from '@/lib/rateLimit'
import { OtpPurpose } from '@prisma/client'

const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = forgotPasswordSchema.parse(body)

    // Check rate limit
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || undefined
    const rateLimitCheck = await checkResetRateLimit(validated.email, ip)
    
    if (!rateLimitCheck.allowed) {
      return NextResponse.json(
        { error: rateLimitCheck.message || 'Too many reset requests' },
        { status: 429 }
      )
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: validated.email },
    })

    // Don't reveal if user exists (security best practice)
    if (!user) {
      return NextResponse.json(
        {
          success: true,
          message: 'If an account exists with this email, a password reset OTP has been sent.',
        },
        { status: 200 }
      )
    }

    // Delete old reset OTPs
    await prisma.otpToken.deleteMany({
      where: {
        userId: user.id,
        purpose: OtpPurpose.RESET_PASSWORD,
      },
    })

    // Generate and send OTP
    const otp = generateOtp()
    const otpHash = await hashOtp(otp)
    const expiresAt = getOtpExpiry()

    await prisma.otpToken.create({
      data: {
        userId: user.id,
        purpose: OtpPurpose.RESET_PASSWORD,
        otpHash,
        expiresAt,
      },
    })

    await sendPasswordResetOtp(user.email, otp)

    return NextResponse.json(
      {
        success: true,
        message: 'If an account exists with this email, a password reset OTP has been sent.',
      },
      { status: 200 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Forgot password error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
