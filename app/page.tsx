import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { verifyToken } from '@/lib/auth'

export default async function Home() {
  const cookieStore = cookies()
  const token = cookieStore.get('session_token')?.value

  if (token) {
    const payload = verifyToken(token)
    if (payload && payload.isVerified) {
      redirect('/game')
    }
  }

  redirect('/login')
}
