'use client'

import { useEffect, useState } from 'react'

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
  const [rotation, setRotation] = useState(0)

  // Reset rotation when side changes to align properly without animation if not flipping
  useEffect(() => {
    if (!isFlipping) {
      // If side is A, we want 0 (or 360, 720, etc). If side is B, we want 180 (or 540, etc).
      // specific logic to ensure we don't spin backwards unnecessarily could be added,
      // but for now, simple 0/180 or keeping current rotation modulus might be enough.
      // Let's just set it based on the *result*.

      // Actually, to make it smooth, we should just let the flipping logic handle the final state.
      // But if we load the page with Side B, we want it to show Side B.
      if (side === 'A') {
        setRotation(r => {
          const remainder = r % 360
          return r - remainder // Reset to nearest full circle
        })
      } else {
        setRotation(r => {
          const remainder = r % 360
          return r - remainder + 180 // Reset to nearest half circle
        })
      }
    }
  }, [side, isFlipping])

  useEffect(() => {
    if (isFlipping) {
      // Add a large amount of rotation to simulate spinning
      // We add enough full rotations (360 * 5) plus the target offset
      setRotation(curr => curr + 1800 + (side === 'A' ? 0 : 180))
    }
  }, [isFlipping, side])

  return (
    <div className="flex flex-col items-center justify-center perspective-1000">
      <div
        className="relative w-48 h-48 transform-style-3d transition-transform duration-[3s] ease-out"
        style={{ transform: `rotateY(${isFlipping ? rotation + 3600 : (side === 'A' ? 0 : 180)}deg)` }}
      >
        {/* Side A (Front) */}
        <div
          className="absolute inset-0 w-full h-full rounded-full flex items-center justify-center backface-hidden shadow-2xl border-4 border-white/20 glass"
          style={{
            background: 'linear-gradient(135deg, #FF9966 0%, #FF5E62 100%)',
          }}
        >
          <div className="flex flex-col items-center text-white">
            {sideAEmoji && <div className="text-6xl mb-2 drop-shadow-md">{sideAEmoji}</div>}
            <div className="text-xl font-bold uppercase tracking-wider drop-shadow-sm">{sideALabel}</div>
          </div>
        </div>

        {/* Side B (Back) */}
        <div
          className="absolute inset-0 w-full h-full rounded-full flex items-center justify-center backface-hidden rotate-y-180 shadow-2xl border-4 border-white/20 glass"
          style={{
            background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
          }}
        >
          <div className="flex flex-col items-center text-white">
            {sideBEmoji && <div className="text-6xl mb-2 drop-shadow-md">{sideBEmoji}</div>}
            <div className="text-xl font-bold uppercase tracking-wider drop-shadow-sm">{sideBLabel}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
