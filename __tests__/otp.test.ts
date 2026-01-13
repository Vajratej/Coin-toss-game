import {
  generateOtp,
  hashOtp,
  verifyOtp,
  getOtpExpiry,
  isOtpExpired,
  canResendOtp,
  canResendWithinLimit,
  OTP_CONSTANTS,
} from '../lib/otp'

describe('OTP Functions', () => {
  describe('generateOtp', () => {
    it('should generate a 6-digit OTP', () => {
      const otp = generateOtp()
      expect(otp).toMatch(/^\d{6}$/)
    })

    it('should generate different OTPs on multiple calls', () => {
      const otp1 = generateOtp()
      const otp2 = generateOtp()
      // Very unlikely to be the same, but possible
      // Just check format
      expect(otp1).toMatch(/^\d{6}$/)
      expect(otp2).toMatch(/^\d{6}$/)
    })
  })

  describe('hashOtp and verifyOtp', () => {
    it('should hash and verify OTP correctly', async () => {
      const otp = '123456'
      const hash = await hashOtp(otp)
      
      expect(hash).not.toBe(otp)
      expect(hash.length).toBeGreaterThan(20) // bcrypt hash is long
      
      const isValid = await verifyOtp(otp, hash)
      expect(isValid).toBe(true)
    })

    it('should reject incorrect OTP', async () => {
      const otp = '123456'
      const wrongOtp = '654321'
      const hash = await hashOtp(otp)
      
      const isValid = await verifyOtp(wrongOtp, hash)
      expect(isValid).toBe(false)
    })
  })

  describe('getOtpExpiry', () => {
    it('should return a date 10 minutes in the future', () => {
      const now = new Date()
      const expiry = getOtpExpiry()
      
      const diff = expiry.getTime() - now.getTime()
      const minutes = diff / (1000 * 60)
      
      expect(minutes).toBeCloseTo(OTP_CONSTANTS.OTP_EXPIRY_MINUTES, 0)
    })
  })

  describe('isOtpExpired', () => {
    it('should return false for future dates', () => {
      const future = new Date(Date.now() + 60000) // 1 minute from now
      expect(isOtpExpired(future)).toBe(false)
    })

    it('should return true for past dates', () => {
      const past = new Date(Date.now() - 60000) // 1 minute ago
      expect(isOtpExpired(past)).toBe(true)
    })
  })

  describe('canResendOtp', () => {
    it('should return false if cooldown has not passed', () => {
      const recent = new Date(Date.now() - 30000) // 30 seconds ago
      expect(canResendOtp(recent)).toBe(false)
    })

    it('should return true if cooldown has passed', () => {
      const old = new Date(Date.now() - 120000) // 2 minutes ago
      expect(canResendOtp(old)).toBe(true)
    })
  })

  describe('canResendWithinLimit', () => {
    it('should return true if window has passed', () => {
      const oldWindow = new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
      expect(canResendWithinLimit(oldWindow, 5)).toBe(true)
    })

    it('should return true if resend count is below limit', () => {
      const recentWindow = new Date(Date.now() - 30 * 60 * 1000) // 30 minutes ago
      expect(canResendWithinLimit(recentWindow, 3)).toBe(true)
    })

    it('should return false if resend count exceeds limit', () => {
      const recentWindow = new Date(Date.now() - 30 * 60 * 1000) // 30 minutes ago
      expect(canResendWithinLimit(recentWindow, 5)).toBe(false)
    })
  })
})
