import { useCallback, useState } from 'react'
import { noteToText } from './utils.js'

// Shared copy-to-clipboard behaviour for the card, row, and modal copy buttons:
// copies the note as plain text and flips `copied` on for a moment of feedback.
export function useCopyNote(note, resetMs = 1400) {
  const [copied, setCopied] = useState(false)

  const copy = useCallback(
    async (e) => {
      e?.stopPropagation()
      try {
        await navigator.clipboard.writeText(noteToText(note))
        setCopied(true)
        setTimeout(() => setCopied(false), resetMs)
      } catch {
        /* clipboard unavailable */
      }
    },
    [note, resetMs],
  )

  return [copied, copy]
}
