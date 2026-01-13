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
      <div className="text-center text-gray-500 py-8">
        <p>No tosses yet. Start tossing!</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <h3 className="text-lg font-semibold mb-4">Recent Tosses</h3>
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {history.map((toss) => (
          <div
            key={toss.id}
            className="bg-white rounded-lg p-3 shadow-sm border border-gray-200"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="font-medium">Side {toss.result}</span>
                <span className="text-gray-500 ml-2">→</span>
                <span className="text-primary-600 font-semibold ml-2">
                  {toss.winner}
                </span>
              </div>
              <span className="text-xs text-gray-400">
                {new Date(toss.timestamp).toLocaleTimeString()}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
