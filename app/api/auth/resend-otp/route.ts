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
    let user = await prisma.user.findUnique({
      where: { email: validated.email },
    })

    let pendingUser = null

    if (!user) {
      pendingUser = await prisma.pendingUser.findUnique({
        where: { email: validated.email },
      })

      if (!pendingUser) {
        return NextResponse.json(
          { error: 'User not found' },
          { status: 404 }
        )
      }
    }

    // Find most recent OTP token
    const existingOtp = await prisma.otpToken.findFirst({
      where: {
        OR: [
          { userId: user?.id },
          { pendingUserId: pendingUser?.id }
        ],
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

    const otpData: any = {
      purpose: validated.purpose as OtpPurpose,
      otpHash,
      expiresAt,
      resendCountWindowStart: resetWindow ? now : existingOtp?.resendCountWindowStart || now,
      resendCount: resetWindow ? 1 : (existingOtp?.resendCount || 0) + 1,
    }

    if (user) {
      otpData.userId = user.id
    } else if (pendingUser) {
      otpData.pendingUserId = pendingUser.id
    }

    await prisma.otpToken.create({
      data: otpData,
    })

    // Send OTP email
    const emailTarget = user?.email || pendingUser?.email
    if (!emailTarget) throw new Error("No email target found") // Should not happen

    if (validated.purpose === 'VERIFY_EMAIL') {
      await sendVerificationOtp(emailTarget, otp)
    } else {
      if (pendingUser) {
        return NextResponse.json(
          { error: 'Cannot reset password for pending user' },
          { status: 400 }
        )
      }
      await sendPasswordResetOtp(emailTarget, otp)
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
