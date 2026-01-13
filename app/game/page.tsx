'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Coin } from '@/components/Coin'
import { TossHistory } from '@/components/TossHistory'
import { SideEditor } from '@/components/SideEditor'
import { PlayerEditor } from '@/components/PlayerEditor'
import { useToast } from '@/components/ui/Toast'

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
  const [sideADescription, setSideADescription] = useState('')
  const [sideBDescription, setSideBDescription] = useState('')
  const [player1Side, setPlayer1Side] = useState<'A' | 'B'>('A')
  const [currentResult, setCurrentResult] = useState<'A' | 'B' | null>(null)
  const [isFlipping, setIsFlipping] = useState(false)
  const [history, setHistory] = useState<TossResult[]>([])

  useEffect(() => {
    // Check authentication
    fetch('/api/auth/me')
      .then((res) => {
        if (!res.ok) {
          router.push('/login')
        }
      })
      .catch(() => {
        router.push('/login')
      })

    // Load from localStorage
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
      history: history.slice(0, 10), // Only save last 10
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

    // Use crypto.getRandomValues for cryptographically secure randomness
    setTimeout(() => {
      const randomValue = crypto.getRandomValues(new Uint32Array(1))[0]
      const result: 'A' | 'B' = randomValue % 2 === 0 ? 'A' : 'B'
      
      setCurrentResult(result)
      setIsFlipping(false)

      const winner = result === player1Side ? player1Name : player2Name
      const newToss: TossResult = {
        id: Date.now().toString(),
        result,
        winner,
        timestamp: new Date(),
      }

      setHistory((prev) => [newToss, ...prev].slice(0, 10))
      showToast(`Winner: ${winner}!`, 'success')
    }, 600)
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
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 p-4">
      {ToastComponent}
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-900">🎲 Coin Toss Game</h1>
            <Button onClick={handleLogout} variant="secondary">
              Logout
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column: Setup */}
          <div className="space-y-6">
            {/* Game Setup */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Game Setup</h2>
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-3">Players</h3>
                  <PlayerEditor
                    player1Name={player1Name}
                    player2Name={player2Name}
                    onPlayer1Change={setPlayer1Name}
                    onPlayer2Change={setPlayer2Name}
                  />
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-3">Side A</h3>
                  <SideEditor
                    label={sideALabel}
                    emoji={sideAEmoji}
                    description={sideADescription}
                    onLabelChange={setSideALabel}
                    onEmojiChange={setSideAEmoji}
                    onDescriptionChange={setSideADescription}
                  />
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-3">Side B</h3>
                  <SideEditor
                    label={sideBLabel}
                    emoji={sideBEmoji}
                    description={sideBDescription}
                    onLabelChange={setSideBLabel}
                    onEmojiChange={setSideBEmoji}
                    onDescriptionChange={setSideBDescription}
                  />
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-3">Player 1 Chooses</h3>
                  <div className="flex gap-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="player1Side"
                        value="A"
                        checked={player1Side === 'A'}
                        onChange={(e) => setPlayer1Side(e.target.value as 'A' | 'B')}
                        className="mr-2"
                      />
                      Side A ({sideALabel})
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="player1Side"
                        value="B"
                        checked={player1Side === 'B'}
                        onChange={(e) => setPlayer1Side(e.target.value as 'A' | 'B')}
                        className="mr-2"
                      />
                      Side B ({sideBLabel})
                    </label>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">
                    {player2Name} will automatically get{' '}
                    {player1Side === 'A' ? 'Side B' : 'Side A'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Game & Results */}
          <div className="space-y-6">
            {/* Toss Area */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Toss Coin</h2>
              
              <div className="flex flex-col items-center space-y-6">
                <Coin
                  side={currentResult || player1Side}
                  sideALabel={sideALabel}
                  sideBLabel={sideBLabel}
                  sideAEmoji={sideAEmoji}
                  sideBEmoji={sideBEmoji}
                  isFlipping={isFlipping}
                />

                {currentResult && !isFlipping && (
                  <div className="text-center space-y-2">
                    <p className="text-xl font-semibold text-gray-700">
                      Coin landed on: <span className="text-primary-600">Side {currentResult}</span>
                    </p>
                    <p className="text-2xl font-bold text-primary-600">
                      Winner: {currentResult === player1Side ? player1Name : player2Name}!
                    </p>
                  </div>
                )}

                <Button
                  onClick={handleToss}
                  variant="primary"
                  disabled={isFlipping}
                  className="px-8 py-3 text-lg"
                >
                  {isFlipping ? 'Tossing...' : 'Toss Coin'}
                </Button>

                <Button
                  onClick={handleReset}
                  variant="destructive"
                  className="px-6 py-2"
                >
                  Reset Game
                </Button>
              </div>
            </div>

            {/* History */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <TossHistory history={history} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
