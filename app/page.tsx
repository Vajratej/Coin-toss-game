import { cookies } from 'next/headers'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { verifyToken } from '@/lib/auth'
import { GlassCard } from '@/components/ui/GlassCard'

export default async function Home() {
  redirect('/game')
}
