'use client'

import { Input } from './ui/Input'

interface PlayerEditorProps {
  player1Name: string
  player2Name: string
  onPlayer1Change: (name: string) => void
  onPlayer2Change: (name: string) => void
}

export function PlayerEditor({
  player1Name,
  player2Name,
  onPlayer1Change,
  onPlayer2Change,
}: PlayerEditorProps) {
  return (
    <div className="space-y-3">
      <Input
        label="Player 1 Name"
        value={player1Name}
        onChange={(e) => onPlayer1Change(e.target.value)}
        placeholder="Enter Player 1 name"
        maxLength={30}
      />
      <Input
        label="Player 2 Name"
        value={player2Name}
        onChange={(e) => onPlayer2Change(e.target.value)}
        placeholder="Enter Player 2 name"
        maxLength={30}
      />
    </div>
  )
}
