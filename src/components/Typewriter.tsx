import { useEffect, useState } from 'react'

const KEYSTROKE_MS = 60
const BACKSPACE_MS = 35
const LINGER_MS = 1800 // a finished word stays up this long...
const BEAT_MS = 200 // ...plus this short beat before erasing starts

type Stage = 'write' | 'linger' | 'erase' | 'still'
type Cursor = { word: number; chars: number; stage: Stage }

// Where the cursor moves next and how long to wait first; null means stop here.
function advance(words: string[], at: Cursor): { wait: number; to: Cursor } | null {
  const nextWord: Cursor = { word: (at.word + 1) % words.length, chars: 0, stage: 'write' }
  switch (at.stage) {
    case 'write':
      return at.chars < words[at.word].length
        ? { wait: KEYSTROKE_MS, to: { ...at, chars: at.chars + 1 } }
        : { wait: LINGER_MS, to: { ...at, stage: 'linger' } }
    case 'linger':
      return { wait: BEAT_MS, to: at.chars > 0 ? { ...at, stage: 'erase' } : nextWord }
    case 'erase':
      return { wait: BACKSPACE_MS, to: at.chars > 1 ? { ...at, chars: at.chars - 1 } : nextWord }
    default:
      return null
  }
}

// Cycles through `words`: type one out, hold it, erase it, go to the next.
function useTypedText(words: string[]) {
  const [cursor, setCursor] = useState<Cursor>({ word: 0, chars: 0, stage: 'write' })

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // no animation: park on the first word for good
      if (cursor.stage !== 'still') setCursor({ word: 0, chars: words[0].length, stage: 'still' })
      return
    }
    const step = advance(words, cursor)
    if (!step) return
    const timer = setTimeout(() => setCursor(step.to), step.wait)
    return () => clearTimeout(timer)
  }, [cursor, words])

  return words[cursor.word].slice(0, cursor.chars)
}

export default function Typewriter({ words }: { words: string[] }) {
  const typed = useTypedText(words)
  return (
    <p className="typewriter">
      <span className="sr-only">{words.join(', ')}</span>
      <span aria-hidden="true">
        <span className="typewriter__prompt">&gt; </span>
        {typed}
        <span className="typewriter__cursor">|</span>
      </span>
    </p>
  )
}
