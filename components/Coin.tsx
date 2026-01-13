'use client'

import { useState, useEffect } from 'react'

interface CoinProps {
  side: 'A' | 'B'
  sideALabel: string
  sideBLabel: string
  sideAEmoji?: string
  sideBEmoji?: string
  isFlipping?: boolean
}

export function Coin({
  side,
  sideALabel,
  sideBLabel,
  sideAEmoji,
  sideBEmoji,
  isFlipping = false,
}: CoinProps) {
  const [displaySide, setDisplaySide] = useState<'A' | 'B'>(side)

  useEffect(() => {
    if (isFlipping) {
      // Show animation by cycling through sides
      const interval = setInterval(() => {
        setDisplaySide((prev) => (prev === 'A' ? 'B' : 'A'))
      }, 100)

      const timeout = setTimeout(() => {
        clearInterval(interval)
        setDisplaySide(side)
      }, 600)

      return () => {
        clearInterval(interval)
        clearTimeout(timeout)
      }
    } else {
      setDisplaySide(side)
    }
  }, [side, isFlipping])

  return (
    <div className="flex flex-col items-center justify-center">
      <div
        className={`w-32 h-32 rounded-full border-4 border-gray-800 flex items-center justify-center text-4xl font-bold shadow-lg transition-transform duration-300 ${
          isFlipping ? 'animate-coin-flip' : ''
        }`}
        style={{
          background: displaySide === 'A' 
            ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
            : 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        }}
      >
        <div className="text-white text-center">
          {displaySide === 'A' ? (
            <>
              {sideAEmoji && <div className="text-5xl">{sideAEmoji}</div>}
              <div className="text-sm mt-1">{sideALabel}</div>
            </>
          ) : (
            <>
              {sideBEmoji && <div className="text-5xl">{sideBEmoji}</div>}
              <div className="text-sm mt-1">{sideBLabel}</div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
