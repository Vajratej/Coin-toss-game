import { prisma } from './prisma'

const MAX_LOGIN_ATTEMPTS = 5
const LOCKOUT_DURATION_MINUTES = 15
const MAX_RESET_REQUESTS_PER_HOUR = 3

/**
 * Check if email/IP is rate limited for login attempts
 */
export async function checkLoginRateLimit(
  email: string,
  ip?: string
): Promise<{ allowed: boolean; lockedUntil?: Date; message?: string }> {
  const now = new Date()
  
  // Check existing login attempt record
  const attempt = await prisma.loginAttempt.findFirst({
    where: {
      email,
      OR: [
        { lockedUntil: { gt: now } },
        { attempts: { gte: MAX_LOGIN_ATTEMPTS } },
      ],
    },
  })
  
  if (attempt && attempt.lockedUntil && attempt.lockedUntil > now) {
    return {
      allowed: false,
      lockedUntil: attempt.lockedUntil,
      message: `Too many login attempts. Please try again after ${attempt.lockedUntil.toLocaleString()}`,
    }
  }
  
  // Clean up old attempts
  await prisma.loginAttempt.deleteMany({
    where: {
      email,
      lockedUntil: { lt: now },
      attempts: { lt: MAX_LOGIN_ATTEMPTS },
    },
  })
  
  return { allowed: true }
}

/**
 * Record a failed login attempt
 */
export async function recordFailedLoginAttempt(email: string, ip?: string): Promise<void> {
  const now = new Date()
  
  const existing = await prisma.loginAttempt.findFirst({
    where: { email },
  })
  
  if (existing) {
    const newAttempts = existing.attempts + 1
    const lockedUntil =
      newAttempts >= MAX_LOGIN_ATTEMPTS
        ? new Date(now.getTime() + LOCKOUT_DURATION_MINUTES * 60 * 1000)
        : null
    
    await prisma.loginAttempt.update({
      where: { id: existing.id },
      data: {
        attempts: newAttempts,
        lockedUntil,
        updatedAt: now,
      },
    })
  } else {
    await prisma.loginAttempt.create({
      data: {
        email,
        ip,
        attempts: 1,
      },
    })
  }
}

/**
 * Clear login attempts on successful login
 */
export async function clearLoginAttempts(email: string): Promise<void> {
  await prisma.loginAttempt.deleteMany({
    where: { email },
  })
}

/**
 * Check if password reset requests are rate limited
 */
export async function checkResetRateLimit(
  email: string,
  ip?: string
): Promise<{ allowed: boolean; message?: string }> {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000)
  
  const recentAttempts = await prisma.loginAttempt.count({
    where: {
      email,
      createdAt: { gte: oneHourAgo },
    },
  })
  
  if (recentAttempts >= MAX_RESET_REQUESTS_PER_HOUR) {
    return {
      allowed: false,
      message: 'Too many password reset requests. Please try again later.',
    }
  }
  
  return { allowed: true }
}
