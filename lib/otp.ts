import bcrypt from 'bcrypt'
import { randomInt } from 'crypto'

const OTP_LENGTH = 6
const OTP_EXPIRY_MINUTES = 10
const MAX_ATTEMPTS = 5
const RESEND_COOLDOWN_SECONDS = 60
const MAX_RESENDS_PER_HOUR = 5

/**
 * Generate a random 6-digit OTP
 */
export function generateOtp(): string {
  return randomInt(100000, 999999).toString()
}

/**
 * Hash an OTP using bcrypt
 */
export async function hashOtp(otp: string): Promise<string> {
  return bcrypt.hash(otp, 10)
}

/**
 * Verify an OTP against its hash
 */
export async function verifyOtp(otp: string, hash: string): Promise<boolean> {
  return bcrypt.compare(otp, hash)
}

/**
 * Calculate OTP expiry time (10 minutes from now)
 */
export function getOtpExpiry(): Date {
  const expiry = new Date()
  expiry.setMinutes(expiry.getMinutes() + OTP_EXPIRY_MINUTES)
  return expiry
}

/**
 * Check if OTP is expired
 */
export function isOtpExpired(expiresAt: Date): boolean {
  return new Date() > expiresAt
}

/**
 * Check if resend cooldown period has passed
 */
export function canResendOtp(lastSentAt: Date): boolean {
  const cooldownEnd = new Date(lastSentAt.getTime() + RESEND_COOLDOWN_SECONDS * 1000)
  return new Date() > cooldownEnd
}

/**
 * Check if user can resend OTP (within hourly limit)
 */
export function canResendWithinLimit(
  resendCountWindowStart: Date,
  resendCount: number
): boolean {
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000)
  
  // If window has passed, reset count
  if (resendCountWindowStart < oneHourAgo) {
    return true
  }
  
  return resendCount < MAX_RESENDS_PER_HOUR
}

export const OTP_CONSTANTS = {
  OTP_LENGTH,
  OTP_EXPIRY_MINUTES,
  MAX_ATTEMPTS,
  RESEND_COOLDOWN_SECONDS,
  MAX_RESENDS_PER_HOUR,
}
