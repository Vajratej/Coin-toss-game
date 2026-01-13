import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifyToken } from '@/lib/auth'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Protect /game route
  if (pathname.startsWith('/game')) {
    const token = request.cookies.get('session_token')?.value

    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url))
    }

    const payload = verifyToken(token)

    if (!payload || !payload.isVerified) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  // Redirect authenticated users away from auth pages
  if (['/login', '/signup'].includes(pathname)) {
    const token = request.cookies.get('session_token')?.value

    if (token) {
      const payload = verifyToken(token)
      if (payload && payload.isVerified) {
        return NextResponse.redirect(new URL('/game', request.url))
      }
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/game/:path*', '/login', '/signup'],
}
