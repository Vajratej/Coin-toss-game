import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'
const SESSION_COOKIE_NAME = 'session_token'

// Session durations
export const SESSION_DURATIONS = {
  SHORT: 2 * 60 * 60, // 2 hours in seconds
  LONG: 30 * 24 * 60 * 60, // 30 days in seconds
} as const

export interface JWTPayload {
  userId: string
  email: string
  isVerified: boolean
}

/**
 * Create a JWT token
 */
export function createToken(payload: JWTPayload, rememberMe: boolean = false): string {
  const expiresIn = rememberMe ? SESSION_DURATIONS.LONG : SESSION_DURATIONS.SHORT
  return jwt.sign(payload, JWT_SECRET, { expiresIn })
}

/**
 * Verify a JWT token
 */
export function verifyToken(token: string): JWTPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload
    return decoded
  } catch (error) {
    return null
  }
}

/**
 * Set session cookie
 */
export function setSessionCookie(token: string, rememberMe: boolean = false) {
  const cookieStore = cookies()
  const maxAge = rememberMe ? SESSION_DURATIONS.LONG : SESSION_DURATIONS.SHORT
  
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge,
    path: '/',
  })
}

/**
 * Get session token from cookie
 */
export function getSessionToken(): string | null {
  const cookieStore = cookies()
  return cookieStore.get(SESSION_COOKIE_NAME)?.value || null
}

/**
 * Clear session cookie
 */
export function clearSessionCookie() {
  const cookieStore = cookies()
  cookieStore.delete(SESSION_COOKIE_NAME)
}

/**
 * Get current user from session
 */
export async function getCurrentUser(): Promise<JWTPayload | null> {
  const token = getSessionToken()
  if (!token) {
    return null
  }
  
  return verifyToken(token)
}

/**
 * Create authenticated response
 */
export function createAuthResponse(
  payload: JWTPayload,
  rememberMe: boolean = false,
  redirectTo: string = '/game'
): NextResponse {
  const token = createToken(payload, rememberMe)
  const response = NextResponse.json(
    { success: true, user: { id: payload.userId, email: payload.email } },
    { status: 200 }
  )
  
  const maxAge = rememberMe ? SESSION_DURATIONS.LONG : SESSION_DURATIONS.SHORT
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge,
    path: '/',
  })
  
  return response
}
