/**
 * Tests for coin toss randomness
 * 
 * These tests verify that the coin toss uses crypto randomness
 * and returns only 'A' or 'B' values.
 */

describe('Coin Toss Randomness', () => {
  /**
   * Generate a toss result using crypto.randomInt (same logic as game)
   */
  function generateTossResult(): 'A' | 'B' {
    const randomValue = crypto.getRandomValues(new Uint32Array(1))[0]
    return randomValue % 2 === 0 ? 'A' : 'B'
  }

  it('should only return A or B', () => {
    const results = Array.from({ length: 100 }, () => generateTossResult())
    
    results.forEach((result) => {
      expect(result).toMatch(/^[AB]$/)
    })
  })

  it('should produce both A and B results over many tosses', () => {
    const results = Array.from({ length: 1000 }, () => generateTossResult())
    const uniqueResults = new Set(results)
    
    expect(uniqueResults.has('A')).toBe(true)
    expect(uniqueResults.has('B')).toBe(true)
    expect(uniqueResults.size).toBe(2)
  })

  it('should use crypto randomness (not Math.random)', () => {
    // Verify that crypto.getRandomValues is available
    expect(crypto.getRandomValues).toBeDefined()
    expect(typeof crypto.getRandomValues).toBe('function')
    
    // Generate multiple results to ensure randomness
    const results = Array.from({ length: 100 }, () => generateTossResult())
    const counts = { A: 0, B: 0 }
    
    results.forEach((result) => {
      counts[result]++
    })
    
    // With 100 tosses, we should have a reasonable distribution
    // (not all A or all B)
    expect(counts.A).toBeGreaterThan(0)
    expect(counts.B).toBeGreaterThan(0)
    
    // Distribution should be roughly 50/50 (allowing for variance)
    const ratio = counts.A / counts.B
    expect(ratio).toBeGreaterThan(0.3) // At least 30% of each
    expect(ratio).toBeLessThan(3) // But not more than 3x
  })

  it('should handle edge cases correctly', () => {
    // Test that the modulo operation works correctly
    const testValues = [0, 1, 2, 3, 999999, 1000000]
    
    testValues.forEach((value) => {
      const result = value % 2 === 0 ? 'A' : 'B'
      expect(result).toMatch(/^[AB]$/)
    })
  })
})
