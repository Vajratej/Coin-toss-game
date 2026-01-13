import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { generateOtp, hashOtp, getOtpExpiry, canResendOtp, canResendWithinLimit } from '@/lib/otp'
import { sendVerificationOtp, sendPasswordResetOtp } from '@/lib/email'
import { OtpPurpose } from '@prisma/client'

const resendOtpSchema = z.object({
  email: z.string().email(),
  purpose: z.enum(['VERIFY_EMAIL', 'RESET_PASSWORD']),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = resendOtpSchema.parse(body)

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: validated.email },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Find most recent OTP token
    const existingOtp = await prisma.otpToken.findFirst({
      where: {
        userId: user.id,
        purpose: validated.purpose as OtpPurpose,
      },
      orderBy: { createdAt: 'desc' },
    })

    if (existingOtp) {
      // Check cooldown
      if (!canResendOtp(existingOtp.lastSentAt)) {
        const cooldownEnd = new Date(
          existingOtp.lastSentAt.getTime() + 60 * 1000
        )
        const secondsRemaining = Math.ceil(
          (cooldownEnd.getTime() - Date.now()) / 1000
        )
        return NextResponse.json(
          {
            error: `Please wait ${secondsRemaining} seconds before requesting a new OTP`,
            cooldownSeconds: secondsRemaining,
          },
          { status: 429 }
        )
      }

      // Check hourly limit
      if (!canResendWithinLimit(existingOtp.resendCountWindowStart, existingOtp.resendCount)) {
        return NextResponse.json(
          {
            error: 'Too many OTP requests. Please try again later.',
          },
          { status: 429 }
        )
      }

      // Delete old OTP
      await prisma.otpToken.delete({ where: { id: existingOtp.id } })
    }

    // Generate new OTP
    const otp = generateOtp()
    const otpHash = await hashOtp(otp)
    const expiresAt = getOtpExpiry()
    const now = new Date()

    // Check if we need to reset the resend count window
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000)
    const resetWindow = !existingOtp || existingOtp.resendCountWindowStart < oneHourAgo

    await prisma.otpToken.create({
      data: {
        userId: user.id,
        purpose: validated.purpose as OtpPurpose,
        otpHash,
        expiresAt,
        resendCountWindowStart: resetWindow ? now : existingOtp.resendCountWindowStart,
        resendCount: resetWindow ? 1 : (existingOtp?.resendCount || 0) + 1,
      },
    })

    // Send OTP email
    if (validated.purpose === 'VERIFY_EMAIL') {
      await sendVerificationOtp(user.email, otp)
    } else {
      await sendPasswordResetOtp(user.email, otp)
    }

    return NextResponse.json(
      {
        success: true,
        message: 'OTP has been resent to your email',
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

    console.error('Resend OTP error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
