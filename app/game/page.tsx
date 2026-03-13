'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Coin } from '@/components/Coin'
import { TossHistory } from '@/components/TossHistory'
import { useToast } from '@/components/ui/Toast'
import { GlassCard } from '@/components/ui/GlassCard'
import { Input } from '@/components/ui/Input'

interface TossResult {
  id: string
  result: 'A' | 'B'
  winner: string
  timestamp: Date
}

export default function GamePage() {
  const router = useRouter()
  const { showToast, ToastComponent } = useToast()

  const [player1Name, setPlayer1Name] = useState('Player 1')
  const [player2Name, setPlayer2Name] = useState('Player 2')
  const [sideALabel, setSideALabel] = useState('Heads')
  const [sideBLabel, setSideBLabel] = useState('Tails')
  const [sideAEmoji, setSideAEmoji] = useState('🪙')
  const [sideBEmoji, setSideBEmoji] = useState('🪙')
  const [player1Side, setPlayer1Side] = useState<'A' | 'B'>('A')
  const [currentResult, setCurrentResult] = useState<'A' | 'B' | null>(null)
  const [isFlipping, setIsFlipping] = useState(false)
  const [history, setHistory] = useState<TossResult[]>([])

  useEffect(() => {
    // Check authentication - REMOVED
    // fetch('/api/auth/me')
    //   .then((res) => {
    //     if (!res.ok) {
    //       router.push('/login')
    //     }
    //   })
    //   .catch(() => {
    //     router.push('/login')
    //   })

    // 1. Load Settings from LocalStorage
    const saved = localStorage.getItem('coinTossGame')
    if (saved) {
      try {
        const data = JSON.parse(saved)
        setPlayer1Name(data.player1Name || 'Player 1')
        setPlayer2Name(data.player2Name || 'Player 2')
        setSideALabel(data.sideALabel || 'Heads')
        setSideBLabel(data.sideBLabel || 'Tails')
        setSideAEmoji(data.sideAEmoji || '🪙')
        setSideBEmoji(data.sideBEmoji || '🪙')
        setPlayer1Side(data.player1Side || 'A')

        // 2. Initial History Load from LocalStorage (Fast render)
        if (data.history) {
          setHistory(data.history.map((h: any) => ({
            ...h,
            timestamp: new Date(h.timestamp),
          })))
        }
      } catch (e) {
        console.error('Failed to load saved data:', e)
      }
    }

    // 3. Sync History from Cloud (Source of Truth)
    fetch('/api/game/history')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch history')
        return res.json()
      })
      .then(cloudHistory => {
        if (Array.isArray(cloudHistory)) {
          setHistory(cloudHistory.map((h: any) => ({
            ...h,
            timestamp: new Date(h.timestamp),
          })))
        }
      })
      .catch(err => console.warn('Cloud sync failed - using local history:', err))
  }, [router])

  useEffect(() => {
    // Save to localStorage
    const data = {
      player1Name,
      player2Name,
      sideALabel,
      sideBLabel,
      sideAEmoji,
      sideBEmoji,
      player1Side,
      history: history.slice(0, 50),
    }
    localStorage.setItem('coinTossGame', JSON.stringify(data))
  }, [player1Name, player2Name, sideALabel, sideBLabel, sideAEmoji, sideBEmoji, player1Side, history])

  const handleToss = () => {
    if (!player1Name.trim() || !player2Name.trim()) {
      showToast('Please enter player names', 'error')
      return
    }

    setIsFlipping(true)
    setCurrentResult(null)

    setTimeout(async () => {
      const randomValue = crypto.getRandomValues(new Uint32Array(1))[0]
      const result: 'A' | 'B' = randomValue % 2 === 0 ? 'A' : 'B'

      setCurrentResult(result)
      setIsFlipping(false)

      const winner = result === player1Side ? player1Name : player2Name

      // Optimistic UI Update
      const newToss: TossResult = {
        id: Date.now().toString(),
        result,
        winner,
        timestamp: new Date(),
      }

      setHistory((prev) => [newToss, ...prev].slice(0, 50))

      // Sync to Cloud
      try {
        await fetch('/api/game/history', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ result, winner })
        })
      } catch (error) {
        console.error('Failed to save to cloud:', error)
      }

      showToast(`Winner: ${winner}!`, 'success')
    }, 3000)
  }

  const handleReset = () => {
    if (confirm('Are you sure you want to reset the game? This will clear all history.')) {
      setHistory([])
      setCurrentResult(null)
      localStorage.removeItem('coinTossGame')
      showToast('Game reset!', 'info')
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      router.push('/login')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  return (
    <div className="min-h-screen text-white p-4 md:p-8">
      {ToastComponent}
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <GlassCard className="flex justify-between items-center py-4 px-8">
          <div className="flex items-center gap-3">
            <div className="text-4xl text-shadow-lg">🎲</div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
              Coin Toss
            </h1>
          </div>
          {/* Logout button removed */}
        </GlassCard>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Game Area */}
          <div className="lg:col-span-7 space-y-8">
            <GlassCard className="min-h-[500px] flex flex-col items-center justify-center relative overflow-hidden">
              {/* Decorative background glow */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white/10 rounded-full blur-[100px] pointer-events-none" />

              <h2 className="text-2xl font-medium mb-10 tracking-wide opacity-90 text-center uppercase letter-spacing-2">
                {isFlipping ? 'Flipping...' : 'Ready to Toss'}
              </h2>

              <div className="mb-12 scale-110 sm:scale-125 transition-transform duration-500">
                <Coin
                  side={currentResult || player1Side}
                  sideALabel={sideALabel}
                  sideBLabel={sideBLabel}
                  sideAEmoji={sideAEmoji}
                  sideBEmoji={sideBEmoji}
                  isFlipping={isFlipping}
                />
              </div>

              {currentResult && !isFlipping && (
                <div className="text-center animate-in fade-in slide-in-from-bottom-4 duration-500 mb-8 z-10">
                  <p className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-yellow-200 to-yellow-500 mb-2 drop-shadow-sm">
                    Winner: {currentResult === player1Side ? player1Name : player2Name}!
                  </p>
                  <p className="text-white/60 text-lg">
                    Landed on {currentResult}
                  </p>
                </div>
              )}

              <div className="flex gap-4 z-10 w-full justify-center">
                <Button
                  onClick={handleToss}
                  disabled={isFlipping}
                  className={`
                     px-10 py-4 text-xl font-bold rounded-full transition-all transform shadow-xl
                     ${isFlipping ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 active:scale-95 shadow-purple-500/25'}
                     bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white border-none
                   `}
                >
                  {isFlipping ? '...' : 'TOSS COIN'}
                </Button>

                <Button
                  onClick={handleReset}
                  variant="secondary"
                  className="px-6 rounded-full bg-white/5 hover:bg-red-500/20 text-white border-white/10 backdrop-blur-sm"
                >
                  Reset
                </Button>
              </div>
            </GlassCard>

            {/* History */}
            <GlassCard>
              <h3 className="text-xl font-bold mb-4 opacity-90">Session History</h3>
              <TossHistory history={history} />
            </GlassCard>
          </div>

          {/* Right Column: Settings */}
          <div className="lg:col-span-5 space-y-6">
            <GlassCard className="h-full">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2 border-b border-white/10 pb-4">
                <span>⚙️</span> Game Configuration
              </h2>

              <div className="space-y-8">
                {/* Players Section */}
                <div className="space-y-4">
                  <h3 className="text-sm uppercase tracking-wider font-semibold opacity-70">Players</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Input
                        label="Player 1"
                        variant="glass"
                        value={player1Name}
                        onChange={(e) => setPlayer1Name(e.target.value)}
                        maxLength={15}
                      />
                    </div>
                    <div>
                      <Input
                        label="Player 2"
                        variant="glass"
                        value={player2Name}
                        onChange={(e) => setPlayer2Name(e.target.value)}
                        maxLength={15}
                      />
                    </div>
                  </div>
                </div>

                {/* Sides Config */}
                <div className="space-y-4">
                  <h3 className="text-sm uppercase tracking-wider font-semibold opacity-70">Coin Sides</h3>

                  {/* Side A Configuration */}
                  <div className="bg-gradient-to-br from-orange-500/10 to-transparent rounded-xl p-4 border border-orange-500/20">
                    <div className="flex justify-between items-start mb-3 gap-4">
                      <div className="flex-1">
                        <label className="text-xs text-orange-200 font-bold uppercase mb-1 block">Side A Label</label>
                        <input
                          value={sideALabel}
                          onChange={(e) => setSideALabel(e.target.value)}
                          className="w-full bg-transparent border-b border-orange-500/30 text-white focus:outline-none focus:border-orange-400 text-sm py-1"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-orange-200 font-bold uppercase mb-1 block text-center">Emoji</label>
                        <input
                          value={sideAEmoji}
                          onChange={(e) => setSideAEmoji(e.target.value)}
                          className="w-12 h-10 text-center text-2xl bg-black/20 rounded-lg border border-white/5 focus:ring-2 focus:ring-orange-400 text-white"
                          maxLength={2}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Side B Configuration */}
                  <div className="bg-gradient-to-br from-blue-500/10 to-transparent rounded-xl p-4 border border-blue-500/20">
                    <div className="flex justify-between items-start mb-3 gap-4">
                      <div className="flex-1">
                        <label className="text-xs text-blue-200 font-bold uppercase mb-1 block">Side B Label</label>
                        <input
                          value={sideBLabel}
                          onChange={(e) => setSideBLabel(e.target.value)}
                          className="w-full bg-transparent border-b border-blue-500/30 text-white focus:outline-none focus:border-blue-400 text-sm py-1"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-blue-200 font-bold uppercase mb-1 block text-center">Emoji</label>
                        <input
                          value={sideBEmoji}
                          onChange={(e) => setSideBEmoji(e.target.value)}
                          className="w-12 h-10 text-center text-2xl bg-black/20 rounded-lg border border-white/5 focus:ring-2 focus:ring-blue-400 text-white"
                          maxLength={2}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Prediction Section */}
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <h3 className="text-sm uppercase tracking-wider font-semibold opacity-70 mb-3">Who picks Side A?</h3>
                  <div className="flex bg-black/20 rounded-lg p-1 relative">
                    <div
                      className={`absolute top-1 bottom-1 w-[48%] bg-white/20 rounded shadow transition-all duration-300 ease-out`}
                      style={{ left: player1Side === 'A' ? '1%' : '51%' }}
                    />
                    <button
                      onClick={() => setPlayer1Side('A')}
                      className={`flex-1 py-2 rounded-md text-sm font-medium z-10 transition-colors ${player1Side === 'A' ? 'text-white' : 'text-white/50 hover:text-white'}`}
                    >
                      {player1Name || 'Player 1'}
                    </button>
                    <button
                      onClick={() => setPlayer1Side('B')}
                      className={`flex-1 py-2 rounded-md text-sm font-medium z-10 transition-colors ${player1Side === 'B' ? 'text-white' : 'text-white/50 hover:text-white'}`}
                    >
                      {player2Name || 'Player 2'}
                    </button>
                  </div>
                  <p className="text-xs text-white/40 mt-2 text-center">
                    {player1Side === 'A' ? player2Name : player1Name} will get Side B
                  </p>
                </div>
              </div>
            </GlassCard>

            <div className="text-center text-xs opacity-40 font-mono">
              Premium Coin Toss Edition v2.1
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
