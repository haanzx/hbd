import { useState, useCallback, useRef, useEffect, lazy, Suspense } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

// Lazy load semua komponen untuk code splitting
const OpeningScreen = lazy(() => import('./components/OpeningScreen'))
const Gift1Page = lazy(() => import('./components/Gift1Page'))
const MiniGame = lazy(() => import('./components/MiniGame'))
const Gift2Page = lazy(() => import('./components/Gift2Page'))
const CluePage = lazy(() => import('./components/CluePage'))
const Gift3Page = lazy(() => import('./components/Gift3Page'))
const RevealPage = lazy(() => import('./components/RevealPage'))
const MusicButton = lazy(() => import('./components/MusicButton'))

// Page transition variants
const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.3, ease: 'easeIn' } },
}

// Progress per section (7 sections)
const SECTION_PROGRESS = {
  opening: 0,
  gift1: 14,
  minigame: 28,
  gift2: 42,
  clue: 57,
  gift3: 71,
  reveal: 100,
}

// Sparkle emojis
const SPARKLE_EMOJIS = ['✨', '⭐', '💫']

// Heart trail emojis
const TRAIL_EMOJIS = ['❤️', '💕', '💗']

// Sparkle component
function Sparkle({ id, x, y, emoji, onDone }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 600)
    return () => clearTimeout(timer)
  }, [onDone])

  const directions = useRef(
    Array.from({ length: 3 }, () => ({
      tx: `${(Math.random() - 0.5) * 70}px`,
      ty: `${(Math.random() - 0.5) * 70}px`,
    }))
  ).current

  return (
    <>
      {directions.map((dir, i) => (
        <span
          key={`${id}-${i}`}
          className="sparkle-particle"
          style={{
            left: x,
            top: y,
            fontSize: 10 + Math.random() * 5,
            '--tx': dir.tx,
            '--ty': dir.ty,
          }}
        >
          {emoji}
        </span>
      ))}
    </>
  )
}

// Cursor trail heart component
function TrailHeart({ id: _id, x, y, emoji, onDone }) {
  useEffect(() => {
    const timer = setTimeout(onDone, 800)
    return () => clearTimeout(timer)
  }, [onDone])

  return (
    <span
      className="cursor-heart"
      style={{
        left: x,
        top: y,
        fontSize: 11 + Math.random() * 6,
      }}
    >
      {emoji}
    </span>
  )
}

// Loading fallback
function LoadingFallback() {
  return (
    <div className="flex items-center justify-center min-h-dvh bg-pink-light">
      <div className="w-8 h-8 border-2 border-pink-300 border-t-pink-500 rounded-full animate-spin" />
    </div>
  )
}

// Deteksi mobile sekali saja
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false)
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])
  return isMobile
}

export default function App() {
  const [section, setSection] = useState('opening')
  const [sparkles, setSparkles] = useState([])
  const [trail, setTrail] = useState([])
  const isMobile = useIsMobile()
  const lastTrailTime = useRef(0)
  const sparkleId = useRef(0)
  const trailId = useRef(0)

  const goNext = (next) => () => setSection(next)

  // Click sparkle handler — skip di mobile
  const handleClick = useCallback((e) => {
    if (isMobile) return
    if (e.target.closest('button') || e.target.closest('a')) return

    const id = sparkleId.current++
    const emoji = SPARKLE_EMOJIS[Math.floor(Math.random() * SPARKLE_EMOJIS.length)]
    setSparkles(prev => [...prev, { id, x: e.clientX, y: e.clientY, emoji }])
  }, [isMobile])

  const removeSparkle = useCallback((id) => {
    setSparkles(prev => prev.filter(s => s.id !== id))
  }, [])

  // Mouse trail handler — skip di mobile
  const handleMouseMove = useCallback((e) => {
    if (isMobile) return

    const now = Date.now()
    if (now - lastTrailTime.current < 100) return
    lastTrailTime.current = now

    const id = trailId.current++
    const emoji = TRAIL_EMOJIS[Math.floor(Math.random() * TRAIL_EMOJIS.length)]
    setTrail(prev => {
      const next = [...prev, { id, x: e.clientX, y: e.clientY, emoji }]
      if (next.length > 8) return next.slice(-8)
      return next
    })
  }, [isMobile])

  const removeTrail = useCallback((id) => {
    setTrail(prev => prev.filter(t => t.id !== id))
  }, [])

  const renderSection = () => {
    switch (section) {
      case 'opening':
        return <OpeningScreen onComplete={goNext('gift1')} />
      case 'gift1':
        return <Gift1Page onComplete={goNext('minigame')} />
      case 'minigame':
        return <MiniGame onComplete={goNext('gift2')} />
      case 'gift2':
        return <Gift2Page onComplete={goNext('clue')} />
      case 'clue':
        return <CluePage onComplete={goNext('gift3')} />
      case 'gift3':
        return <Gift3Page onComplete={goNext('reveal')} />
      case 'reveal':
        return <RevealPage />
      default:
        return null
    }
  }

  return (
    <div
      className="relative w-full min-h-dvh overflow-hidden bg-pink-light"
      onClick={handleClick}
      onMouseMove={handleMouseMove}
    >
      {/* Progress bar */}
      <div
        className="progress-bar"
        style={{ width: `${SECTION_PROGRESS[section]}%` }}
      />

      <Suspense fallback={<LoadingFallback />}>
        <AnimatePresence mode="wait">
          <motion.div
            key={section}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="w-full min-h-dvh"
          >
            {renderSection()}
          </motion.div>
        </AnimatePresence>
      </Suspense>

      {/* Sparkle effects — desktop only */}
      {!isMobile && sparkles.map(s => (
        <Sparkle
          key={s.id}
          {...s}
          onDone={() => removeSparkle(s.id)}
        />
      ))}

      {/* Cursor trail hearts — desktop only */}
      {!isMobile && trail.map(t => (
        <TrailHeart
          key={t.id}
          {...t}
          onDone={() => removeTrail(t.id)}
        />
      ))}

      {/* Music button */}
      {section !== 'opening' && (
        <Suspense fallback={null}>
          <MusicButton />
        </Suspense>
      )}
    </div>
  )
}
