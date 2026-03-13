import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifyToken } from '@/lib/auth'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  console.log('Middleware checking:', pathname)

  // Protect /game route - DISABLED for public access
  // if (pathname.startsWith('/game')) {
  //   const token = request.cookies.get('session_token')?.value
  //   console.log('Game route accessed. Token exists:', !!token)

  //   if (!token) {
  //     console.log('No token, redirecting to login')
  //     return NextResponse.redirect(new URL('/login', request.url))
  //   }

  //   const payload = await verifyToken(token)
  //   console.log('Token verified:', !!payload)

  //   if (!payload || !payload.isVerified) {
  //     console.log('Invalid/unverified token, redirecting to login')
  //     return NextResponse.redirect(new URL('/login', request.url))
  //   }
  // }

  // Redirect authenticated users away from auth pages - DISABLED
  // if (['/login', '/signup'].includes(pathname)) {
  //   const token = request.cookies.get('session_token')?.value

  //   if (token) {
  //     const payload = await verifyToken(token)
  //     if (payload && payload.isVerified) {
  //       console.log('Auth page accessed by user, redirecting to game')
  //       return NextResponse.redirect(new URL('/game', request.url))
  //     }
  //   }
  // }

  return NextResponse.next()
}

export const config = {
  matcher: ['/game/:path*', '/login', '/signup'],
}
