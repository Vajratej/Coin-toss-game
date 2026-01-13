'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useToast } from '@/components/ui/Toast'

export default function ResetPasswordPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { showToast, ToastComponent } = useToast()
  
  const email = searchParams.get('email') || ''
  const token = searchParams.get('token') || ''

  const [formData, setFormData] = useState({
    otp: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!email || !token) {
      router.push('/forgot-password')
    }
  }, [email, token, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setErrors({})

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          otp: formData.otp,
          newPassword: formData.newPassword,
          confirmPassword: formData.confirmPassword,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        if (data.details) {
          setErrors(
            data.details.reduce((acc: Record<string, string>, err: any) => {
              acc[err.path[0]] = err.message
              return acc
            }, {})
          )
        } else {
          showToast(data.error || 'Password reset failed', 'error')
        }
        setIsLoading(false)
        return
      }

      showToast('Password reset successful! Please login.', 'success')
      setTimeout(() => {
        router.push('/login')
      }, 2000)
    } catch (error) {
      console.error('Reset password error:', error)
      showToast('An error occurred. Please try again.', 'error')
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100 px-4">
      {ToastComponent}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Reset Password</h1>
          <p className="text-gray-600">Enter the OTP and your new password</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="OTP"
            type="text"
            value={formData.otp}
            onChange={(e) =>
              setFormData({ ...formData, otp: e.target.value.replace(/\D/g, '').slice(0, 6) })
            }
            error={errors.otp}
            required
            maxLength={6}
            placeholder="000000"
          />

          <Input
            label="New Password"
            type="password"
            value={formData.newPassword}
            onChange={(e) =>
              setFormData({ ...formData, newPassword: e.target.value })
            }
            error={errors.newPassword}
            required
            autoComplete="new-password"
            minLength={8}
          />

          <Input
            label="Confirm Password"
            type="password"
            value={formData.confirmPassword}
            onChange={(e) =>
              setFormData({ ...formData, confirmPassword: e.target.value })
            }
            error={errors.confirmPassword}
            required
            autoComplete="new-password"
          />

          <Button type="submit" variant="primary" isLoading={isLoading} className="w-full">
            Reset Password
          </Button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="text-sm text-primary-600 hover:text-primary-700"
          >
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  )
}
