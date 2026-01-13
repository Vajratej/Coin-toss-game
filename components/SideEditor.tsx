'use client'

import { Input } from './ui/Input'

interface SideEditorProps {
  label: string
  emoji?: string
  description?: string
  onLabelChange: (label: string) => void
  onEmojiChange: (emoji: string) => void
  onDescriptionChange: (description: string) => void
}

export function SideEditor({
  label,
  emoji = '',
  description = '',
  onLabelChange,
  onEmojiChange,
  onDescriptionChange,
}: SideEditorProps) {
  return (
    <div className="space-y-3">
      <Input
        label="Label"
        value={label}
        onChange={(e) => onLabelChange(e.target.value)}
        placeholder="e.g., Heads"
        maxLength={20}
      />
      <Input
        label="Emoji/Icon (optional)"
        value={emoji}
        onChange={(e) => onEmojiChange(e.target.value)}
        placeholder="🎲"
        maxLength={5}
      />
      <Input
        label="Description (optional)"
        value={description}
        onChange={(e) => onDescriptionChange(e.target.value)}
        placeholder="Short description"
        maxLength={50}
      />
    </div>
  )
}
