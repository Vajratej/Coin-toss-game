import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import bcrypt from 'bcrypt'
import { prisma } from '@/lib/prisma'
import { generateOtp, hashOtp, getOtpExpiry } from '@/lib/otp'
import { sendVerificationOtp } from '@/lib/email'
import { createAuthResponse } from '@/lib/auth'
import {
  checkLoginRateLimit,
  recordFailedLoginAttempt,
  clearLoginAttempts,
} from '@/lib/rateLimit'
import { OtpPurpose } from '@prisma/client'

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional().default(false),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = loginSchema.parse(body)

    // Check rate limit
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || undefined
    const rateLimitCheck = await checkLoginRateLimit(validated.email, ip)

    if (!rateLimitCheck.allowed) {
      return NextResponse.json(
        { error: rateLimitCheck.message || 'Too many login attempts' },
        { status: 429 }
      )
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: validated.email },
    })

    if (!user) {
      await recordFailedLoginAttempt(validated.email, ip)
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Verify password
    const passwordValid = await bcrypt.compare(validated.password, user.passwordHash)

    if (!passwordValid) {
      await recordFailedLoginAttempt(validated.email, ip)
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Clear failed attempts on successful password verification
    await clearLoginAttempts(validated.email)

    // If user is not verified, send OTP
    if (!user.isVerified) {
      // Delete old verification OTPs
      await prisma.otpToken.deleteMany({
        where: {
          userId: user.id,
          purpose: OtpPurpose.VERIFY_EMAIL,
        },
      })

      // Generate and send new OTP
      const otp = generateOtp()
      const otpHash = await hashOtp(otp)
      const expiresAt = getOtpExpiry()

      await prisma.otpToken.create({
        data: {
          userId: user.id,
          purpose: OtpPurpose.VERIFY_EMAIL,
          otpHash,
          expiresAt,
        },
      })

      await sendVerificationOtp(user.email, otp)

      return NextResponse.json(
        {
          success: true,
          requiresVerification: true,
          message: 'Please verify your email. OTP sent to your email.',
        },
        { status: 200 }
      )
    }

    // User is verified, create session
    // User is verified, create session
    const response = await createAuthResponse(
      {
        userId: user.id,
        email: user.email,
        isVerified: user.isVerified,
      },
      validated.rememberMe
    )

    return response
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
