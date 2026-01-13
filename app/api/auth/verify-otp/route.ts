import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { verifyOtp, isOtpExpired, OTP_CONSTANTS } from '@/lib/otp'
import { createAuthResponse, getCurrentUser } from '@/lib/auth'
import { OtpPurpose } from '@prisma/client'

const verifyOtpSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6, 'OTP must be 6 digits'),
  purpose: z.enum(['VERIFY_EMAIL', 'RESET_PASSWORD']),
  rememberMe: z.boolean().optional().default(false),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = verifyOtpSchema.parse(body)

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

    // Find active OTP token
    const otpToken = await prisma.otpToken.findFirst({
      where: {
        userId: user.id,
        purpose: validated.purpose as OtpPurpose,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    })

    if (!otpToken) {
      return NextResponse.json(
        { error: 'Invalid or expired OTP' },
        { status: 400 }
      )
    }

    // Check if OTP is expired
    if (isOtpExpired(otpToken.expiresAt)) {
      await prisma.otpToken.delete({ where: { id: otpToken.id } })
      return NextResponse.json(
        { error: 'OTP has expired' },
        { status: 400 }
      )
    }

    // Check attempts
    if (otpToken.attempts >= OTP_CONSTANTS.MAX_ATTEMPTS) {
      await prisma.otpToken.delete({ where: { id: otpToken.id } })
      return NextResponse.json(
        { error: 'Maximum attempts exceeded. Please request a new OTP.' },
        { status: 400 }
      )
    }

    // Verify OTP
    const isValid = await verifyOtp(validated.otp, otpToken.otpHash)

    if (!isValid) {
      // Increment attempts
      await prisma.otpToken.update({
        where: { id: otpToken.id },
        data: { attempts: { increment: 1 } },
      })

      const remainingAttempts = OTP_CONSTANTS.MAX_ATTEMPTS - otpToken.attempts - 1
      return NextResponse.json(
        {
          error: 'Invalid OTP',
          remainingAttempts: remainingAttempts > 0 ? remainingAttempts : 0,
        },
        { status: 400 }
      )
    }

    // OTP is valid - delete it
    await prisma.otpToken.delete({ where: { id: otpToken.id } })

    // Handle based on purpose
    if (validated.purpose === 'VERIFY_EMAIL') {
      // Mark user as verified
      await prisma.user.update({
        where: { id: user.id },
        data: { isVerified: true },
      })

      // Create session
      const response = createAuthResponse(
        {
          userId: user.id,
          email: user.email,
          isVerified: true,
        },
        validated.rememberMe
      )

      return response
    } else if (validated.purpose === 'RESET_PASSWORD') {
      // For password reset, just return success - password will be set in reset-password endpoint
      return NextResponse.json(
        {
          success: true,
          message: 'OTP verified. You can now set a new password.',
          token: otpToken.id, // Use OTP token ID as temporary verification token
        },
        { status: 200 }
      )
    }

    return NextResponse.json(
      { error: 'Invalid purpose' },
      { status: 400 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Verify OTP error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
