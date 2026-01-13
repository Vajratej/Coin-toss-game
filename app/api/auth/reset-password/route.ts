import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import bcrypt from 'bcrypt'
import { prisma } from '@/lib/prisma'
import { verifyOtp, isOtpExpired, OTP_CONSTANTS } from '@/lib/otp'
import { OtpPurpose } from '@prisma/client'

const resetPasswordSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6, 'OTP must be 6 digits'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = resetPasswordSchema.parse(body)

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
        purpose: OtpPurpose.RESET_PASSWORD,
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

    // OTP is valid - delete it and update password
    await prisma.otpToken.delete({ where: { id: otpToken.id } })

    // Hash new password
    const passwordHash = await bcrypt.hash(validated.newPassword, 10)

    // Update user password
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Password has been reset successfully. Please login with your new password.',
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

    console.error('Reset password error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
