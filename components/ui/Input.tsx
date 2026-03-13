import React from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  variant?: 'default' | 'glass'
}

export function Input({ label, error, className = '', variant = 'default', ...props }: InputProps) {
  const baseStyles = "w-full px-4 py-2 border rounded-lg focus:outline-none transition-all"

  const variants = {
    default: "bg-white border-gray-300 text-gray-900 focus:ring-2 focus:ring-primary-500 focus:border-transparent",
    glass: "bg-white/10 border-white/20 text-white placeholder-white/40 focus:bg-white/20 focus:border-white/50 focus:ring-2 focus:ring-white/20"
  }

  return (
    <div className="w-full">
      {label && (
        <label className={`block text-sm font-medium mb-1 ${variant === 'glass' ? 'text-white/80' : 'text-gray-700'}`}>
          {label}
        </label>
      )}
      <input
        className={`${baseStyles} ${variants[variant]} ${error ? 'border-red-500 focus:ring-red-500' : ''
          } ${className}`}
        {...props}
      />
      {error && (
        <p className="mt-1 text-sm text-red-400" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
