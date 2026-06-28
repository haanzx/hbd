import { useState, useEffect, useRef, useCallback } from 'react'

// Hook typewriter yang smooth — single state, timer via ref
// Digunakan di CluePage dan RevealPage
export default function useTypewriter(texts, speed = 50, pause = 1200) {
  const [state, setState] = useState({ textIndex: 0, charIndex: 0 })
  const [isComplete, setIsComplete] = useState(false)
  const timerRef = useRef(null)

  const scheduleNext = useCallback((textIndex, charIndex) => {
    const currentText = texts[textIndex]

    if (charIndex < currentText.length) {
      timerRef.current = setTimeout(() => {
        setState(prev => ({ textIndex, charIndex: prev.charIndex + 1 }))
      }, speed)
    } else if (textIndex < texts.length - 1) {
      timerRef.current = setTimeout(() => {
        setState({ textIndex: textIndex + 1, charIndex: 0 })
      }, pause)
    } else {
      setIsComplete(true)
    }
  }, [texts, speed, pause])

  useEffect(() => {
    scheduleNext(state.textIndex, state.charIndex)
    return () => clearTimeout(timerRef.current)
  }, [state.textIndex, state.charIndex, scheduleNext])

  const displayedTexts = texts.map((text, i) => {
    if (i < state.textIndex) return text
    if (i === state.textIndex) return text.slice(0, state.charIndex)
    return ''
  })

  return { displayedTexts, isComplete }
}
