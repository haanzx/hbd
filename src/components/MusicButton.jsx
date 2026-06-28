import { useState, useRef, useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'

// Tombol putar musik dengan glassmorphism
export default function MusicButton() {
  const [isPlaying, setIsPlaying] = useState(true)
  const audioRef = useRef(null)

  useEffect(() => {
    const audio = new Audio('/birthday.mp3')
    audio.loop = true
    audio.volume = 0.5
    audioRef.current = audio
    audio.play().catch(() => setIsPlaying(false))
    return () => {
      audio.pause()
      audio.src = ''
    }
  }, [])

  const toggleMusic = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    if (isPlaying) {
      audio.pause()
    } else {
      audio.play().catch(() => {})
    }
    setIsPlaying(prev => !prev)
  }, [isPlaying])

  return (
    <motion.button
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 1, type: 'spring', stiffness: 200 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={toggleMusic}
      className="fixed bottom-6 right-6 z-50 w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center shadow-deep transition-all"
      style={{
        background: isPlaying
          ? 'linear-gradient(135deg, rgba(244,114,182,0.8), rgba(192,132,252,0.8))'
          : 'rgba(255, 255, 255, 0.25)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.35)',
      }}
    >
      <motion.span
        animate={isPlaying ? {
          rotate: [0, 15, -15, 0],
          scale: [1, 1.1, 1],
        } : {}}
        transition={{ duration: 0.6, repeat: isPlaying ? Infinity : 0 }}
        className="text-lg md:text-xl"
      >
        {isPlaying ? '🎵' : '🔇'}
      </motion.span>
    </motion.button>
  )
}
