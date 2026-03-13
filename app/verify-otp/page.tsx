'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { OtpInput } from '@/components/OtpInput'
import { useToast } from '@/components/ui/Toast'

export default function VerifyOtpPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { showToast, ToastComponent } = useToast()

  const email = searchParams.get('email') || ''
  const purpose = searchParams.get('purpose') || 'VERIFY_EMAIL'
  const rememberMe = searchParams.get('rememberMe') === 'true'

  const [otp, setOtp] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [cooldown, setCooldown] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!email) {
      router.push('/login')
    }
  }, [email, router])

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [cooldown])

  const handleVerify = async () => {
    if (otp.length !== 6) {
      setError('Please enter a 6-digit OTP')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const response = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          otp,
          purpose,
          rememberMe,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Verification failed')
        if (data.remainingAttempts !== undefined) {
          setError(`${data.error} (${data.remainingAttempts} attempts remaining)`)
        }
        setIsLoading(false)
        return
      }

      if (purpose === 'RESET_PASSWORD') {
        showToast('OTP verified! Set your new password.', 'success')
        router.push(`/reset-password?email=${encodeURIComponent(email)}&token=${data.token}`)
      } else {
        showToast('Email verified successfully!', 'success')
        router.push('/game')
      }
    } catch (error) {
      console.error('Verify OTP error:', error)
      showToast('An error occurred. Please try again.', 'error')
      setIsLoading(false)
    }
  }

  const handleResend = async () => {
    if (cooldown > 0) return

    setIsResending(true)
    setError('')

    try {
      const response = await fetch('/api/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          purpose,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        if (data.cooldownSeconds) {
          setCooldown(data.cooldownSeconds)
          showToast(`Please wait ${data.cooldownSeconds} seconds before resending`, 'error')
        } else {
          showToast(data.error || 'Failed to resend OTP', 'error')
        }
        setIsResending(false)
        return
      }

      showToast('OTP has been resent to your email', 'success')
      setCooldown(60)
      setIsResending(false)
    } catch (error) {
      console.error('Resend OTP error:', error)
      showToast('An error occurred. Please try again.', 'error')
      setIsResending(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100 px-4">
      {ToastComponent}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Verify OTP</h1>
          <p className="text-gray-600">
            {purpose === 'VERIFY_EMAIL'
              ? 'Enter the 6-digit code sent to your email'
              : 'Enter the 6-digit code to reset your password'}
          </p>
          <p className="text-sm text-gray-500 mt-2">{email}</p>
        </div>

        <div className="space-y-6">
          <OtpInput
            length={6}
            onComplete={setOtp}
            error={error}
          />

          <Button
            onClick={handleVerify}
            variant="primary"
            isLoading={isLoading}
            className="w-full"
            disabled={otp.length !== 6}
          >
            Verify OTP
          </Button>

          <div className="text-center">
            <button
              onClick={handleResend}
              disabled={cooldown > 0 || isResending}
              className="text-sm text-primary-600 hover:text-primary-700 disabled:text-gray-400 disabled:cursor-not-allowed"
            >
              {cooldown > 0
                ? `Resend OTP in ${cooldown}s`
                : isResending
                  ? 'Sending...'
                  : 'Resend OTP'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
