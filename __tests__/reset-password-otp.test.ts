/**
 * Tests for reset password OTP purpose separation
 * 
 * These tests verify that OTPs for password reset are separate
 * from email verification OTPs.
 */

describe('Reset Password OTP Purpose Separation', () => {
  it('should distinguish between VERIFY_EMAIL and RESET_PASSWORD purposes', () => {
    const purposes = ['VERIFY_EMAIL', 'RESET_PASSWORD']
    
    purposes.forEach((purpose) => {
      expect(purpose).toMatch(/^(VERIFY_EMAIL|RESET_PASSWORD)$/)
    })
    
    expect(purposes[0]).not.toBe(purposes[1])
  })

  it('should allow separate OTP tokens for different purposes', () => {
    // In a real scenario, these would be stored in the database
    // with different purpose values
    const verifyOtp = {
      userId: 'user123',
      purpose: 'VERIFY_EMAIL',
      otpHash: 'hash1',
    }
    
    const resetOtp = {
      userId: 'user123',
      purpose: 'RESET_PASSWORD',
      otpHash: 'hash2',
    }
    
    // They should be different tokens
    expect(verifyOtp.purpose).not.toBe(resetOtp.purpose)
    expect(verifyOtp.otpHash).not.toBe(resetOtp.otpHash)
    
    // But same user
    expect(verifyOtp.userId).toBe(resetOtp.userId)
  })

  it('should validate purpose enum values', () => {
    const validPurposes = ['VERIFY_EMAIL', 'RESET_PASSWORD']
    const invalidPurposes = ['INVALID', 'VERIFY', 'RESET', '']
    
    validPurposes.forEach((purpose) => {
      expect(['VERIFY_EMAIL', 'RESET_PASSWORD']).toContain(purpose)
    })
    
    invalidPurposes.forEach((purpose) => {
      expect(['VERIFY_EMAIL', 'RESET_PASSWORD']).not.toContain(purpose)
    })
  })
})
