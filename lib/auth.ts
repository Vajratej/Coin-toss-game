import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const secret = new TextEncoder().encode(JWT_SECRET);

export interface TokenPayload {
  userId: string;
  email: string;
  isVerified: boolean;
  iat?: number;
  exp?: number;
}

/**
 * Generate a JWT token
 */
export async function signToken(payload: TokenPayload, expiresIn: string | number = '2h'): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secret);
}

/**
 * Verify a JWT token
 */
export async function verifyToken(token: string): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as TokenPayload;
  } catch (error) {
    return null;
  }
}

/**
 * Create a response with a session cookie
 */
export async function createAuthResponse(
  payload: TokenPayload,
  rememberMe: boolean = false
): Promise<NextResponse> {
  const expiresIn = rememberMe ? '30d' : '2h';
  const token = await signToken(payload, expiresIn);
  
  const response = NextResponse.json({
    success: true,
    user: {
      id: payload.userId,
      email: payload.email,
    },
  });

  const cookieExpiry = rememberMe 
    ? 30 * 24 * 60 * 60 * 1000 // 30 days
    : 2 * 60 * 60 * 1000;      // 2 hours

  response.cookies.set({
    name: 'session_token',
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: cookieExpiry / 1000,
  });

  return response;
}
