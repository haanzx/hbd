import { useState, useCallback, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// Emoji untuk memory card game
const EMOJIS = ['❤️', '🌸', '⭐', '🧸']

// Fisher-Yates shuffle
function shuffle(array) {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

// Generate array kartu
function generateCards() {
  const pairs = [...EMOJIS, ...EMOJIS]
  return shuffle(pairs).map((emoji, index) => ({
    id: index,
    emoji,
    isFlipped: false,
    isMatched: false,
  }))
}

// Komponen satu kartu
function Card({ card, onClick, disabled }) {
  const isRevealed = card.isFlipped || card.isMatched

  return (
    <motion.div
      className="card-container w-full aspect-square"
      whileHover={!isRevealed && !disabled ? { scale: 1.08, y: -2 } : {}}
      whileTap={!isRevealed && !disabled ? { scale: 0.95 } : {}}
      onClick={() => !isRevealed && !disabled && onClick(card.id)}
    >
      <div className={`card-inner ${isRevealed ? 'flipped' : ''}`}>
        {/* Belakang kartu */}
        <div className="card-front bg-gradient-to-br from-pink-400 to-purple-400 shadow-deep relative overflow-hidden no-select">
          <div className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: 'radial-gradient(circle, white 1.5px, transparent 1.5px)',
              backgroundSize: '14px 14px',
            }}
          />
          <span className="relative text-xl md:text-2xl drop-shadow-sm">❓</span>
        </div>

        {/* Depan kartu */}
        <div className={`card-back shadow-deep relative overflow-hidden no-select ${
          card.isMatched
            ? 'bg-gradient-to-br from-yellow-100 to-pink-100'
            : 'bg-gradient-to-br from-white to-pink-50'
        }`}>
          <div className="absolute inset-[3px] rounded-[10px] border border-pink-200/50" />
          {card.isMatched && <div className="sparkle-ring rounded-[0.875rem]" />}
          <motion.span
            initial={false}
            animate={card.isMatched ? { scale: [1, 1.4, 1] } : {}}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="relative text-3xl md:text-4xl"
          >
            {card.emoji}
          </motion.span>
        </div>
      </div>
    </motion.div>
  )
}

// Mini game memory card
export default function MiniGame({ onComplete }) {
  const [cards, setCards] = useState(generateCards)
  const [flippedIds, setFlippedIds] = useState([])
  const [isChecking, setIsChecking] = useState(false)
  const [isWon, setIsWon] = useState(false)
  const hasConfettied = useRef(false)
  const confettiRef = useRef(null)

  // Dynamic import confetti saat mount
  useEffect(() => {
    import('canvas-confetti').then(mod => {
      confettiRef.current = mod.default
    })
  }, [])

  useEffect(() => {
    const allMatched = cards.every(c => c.isMatched)
    if (allMatched && !isWon) {
      setIsWon(true)
      if (!hasConfettied.current && confettiRef.current) {
        hasConfettied.current = true
        setTimeout(() => {
          confettiRef.current({
            particleCount: 80,
            spread: 80,
            origin: { x: 0.5, y: 0.5 },
            colors: ['#FFB6C1', '#DDA0DD', '#FFD700', '#FF69B4', '#f472b6'],
          })
        }, 300)
      }
    }
  }, [cards, isWon])

  const handleCardClick = useCallback((id) => {
    if (isChecking) return
    setCards(prev => prev.map(c =>
      c.id === id ? { ...c, isFlipped: true } : c
    ))
    setFlippedIds(prev => [...prev, id])
  }, [isChecking])

  useEffect(() => {
    if (flippedIds.length !== 2) return

    setIsChecking(true)
    const [firstId, secondId] = flippedIds
    const firstCard = cards.find(c => c.id === firstId)
    const secondCard = cards.find(c => c.id === secondId)

    if (firstCard.emoji === secondCard.emoji) {
      setTimeout(() => {
        setCards(prev => prev.map(c =>
          c.id === firstId || c.id === secondId
            ? { ...c, isMatched: true, isFlipped: true }
            : c
        ))
        setFlippedIds([])
        setIsChecking(false)
      }, 500)
    } else {
      setTimeout(() => {
        setCards(prev => prev.map(c =>
          c.id === firstId || c.id === secondId
            ? { ...c, isFlipped: false }
            : c
        ))
        setFlippedIds([])
        setIsChecking(false)
      }, 900)
    }
  }, [flippedIds, cards])

  const matchedCount = cards.filter(c => c.isMatched).length / 2
  const progress = (matchedCount / 4) * 100

  return (
    <div className="flex flex-col items-center justify-center min-h-dvh px-6 md:px-12 py-8 dots-pattern"
      style={{
        background: 'linear-gradient(180deg, #fdf2f8 0%, #fae8ff 50%, #f3e8ff 100%)',
      }}
    >
      {/* Header */}
      <div className="text-center mb-6 w-full max-w-sm md:max-w-xl">
        <div className="flex items-center justify-center gap-2 mb-2">
          <span className="text-xl md:text-2xl">⭐</span>
          <h2 className="font-dancing text-3xl md:text-4xl gradient-text">
            Tantangan Kecil
          </h2>
          <span className="text-xl md:text-2xl">⭐</span>
        </div>
        <p className="text-sm md:text-base text-purple-400/80 font-poppins font-light">
          Cocokkan semua pasangan!
        </p>

        {/* Progress bar */}
        <div className="mt-3 w-full max-w-[200px] md:max-w-[280px] h-2 bg-purple-100 rounded-full overflow-hidden mx-auto">
          <motion.div
            className="h-full rounded-full"
            style={{
              background: 'linear-gradient(90deg, #f472b6, #c084fc)',
            }}
            initial={{ width: '0%' }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          />
        </div>
        <p className="text-xs md:text-sm text-purple-300 font-poppins mt-1">
          {matchedCount} / 4
        </p>
      </div>

      {/* Grid kartu 2x4 */}
      <div className="grid grid-cols-4 gap-3 md:gap-4 w-full max-w-sm md:max-w-xl mb-8">
        {cards.map(card => (
          <Card
            key={card.id}
            card={card}
            onClick={handleCardClick}
            disabled={isChecking}
          />
        ))}
      </div>

      {/* Popup saat menang */}
      <AnimatePresence>
        {isWon && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50 px-6"
          >
            <motion.div
              initial={{ y: 30, scale: 0.9 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 30, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="rounded-3xl p-8 text-center max-w-sm md:max-w-md w-full shadow-deep border border-white/50"
              style={{
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
              }}
            >
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 0.5, repeat: 2 }}
                className="text-6xl md:text-7xl mb-4"
              >
                🎉
              </motion.div>
              <h3 className="font-dancing text-2xl md:text-3xl gradient-text mb-2">
                Yeayy! Kamu berhasil
              </h3>
              <p className="text-gray-600 text-sm md:text-base font-poppins mb-6">
                Kamu berhasil membuka lapisan pertama hadiah. ❤️
              </p>
              <button onClick={onComplete} className="btn-primary">
                Lanjut
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
