'use client'

interface TossResult {
  id: string
  result: 'A' | 'B'
  winner: string
  timestamp: Date
}

interface TossHistoryProps {
  history: TossResult[]
}

export function TossHistory({ history }: TossHistoryProps) {
  if (history.length === 0) {
    return (
      <div className="text-center text-white/40 py-8 italic border border-dashed border-white/10 rounded-xl">
        <p>No tosses yet. Flip the coin!</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
        {history.map((toss) => (
          <div
            key={toss.id}
            className="group bg-white/5 hover:bg-white/10 transition-colors rounded-lg p-3 border border-white/5 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className={`
                w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shadow-inner
                ${toss.result === 'A' ? 'bg-gradient-to-br from-orange-400 to-red-500 text-white' : 'bg-gradient-to-br from-blue-400 to-teal-500 text-white'}
              `}>
                {toss.result}
              </div>
              <div className="flex flex-col">
                <span className="font-medium text-white/90 text-sm">
                  Winner: <span className="text-yellow-300">{toss.winner}</span>
                </span>
              </div>
            </div>
            <span className="text-xs text-white/40 font-mono">
              {new Date(toss.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
