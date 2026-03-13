import { ReactNode } from 'react'

interface GlassCardProps {
  children: ReactNode
  className?: string
  hoverEffect?: boolean
}

export function GlassCard({ children, className = '', hoverEffect = false }: GlassCardProps) {
  return (
    <div 
      className={`
        glass rounded-2xl p-6 
        ${hoverEffect ? 'glass-hover cursor-pointer' : ''} 
        ${className}
      `}
    >
      {children}
    </div>
  )
}
