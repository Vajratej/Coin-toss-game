import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import bcrypt from 'bcrypt'
import { prisma } from '@/lib/prisma'
import { generateOtp, hashOtp, getOtpExpiry } from '@/lib/otp'
import { sendVerificationOtp } from '@/lib/email'
import { OtpPurpose } from '@prisma/client'

const signupSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validated = signupSchema.parse(body)

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: validated.email },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 400 }
      )
    }

    // Hash password
    const passwordHash = await bcrypt.hash(validated.password, 10)

    // Create user
    const user = await prisma.user.create({
      data: {
        email: validated.email,
        passwordHash,
        isVerified: false,
      },
    })

    // Generate and send OTP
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

    // Send OTP email
    await sendVerificationOtp(user.email, otp)

    return NextResponse.json(
      {
        success: true,
        message: 'Account created. Please check your email for verification OTP.',
        userId: user.id,
      },
      { status: 201 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Signup error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
