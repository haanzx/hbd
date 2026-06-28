import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useTypewriter from '../hooks/useTypewriter'

const HEART_EMOJIS = ['❤️', '💕', '💗', '💖', '🤍', '💜', '🩷']

// 5 foto + quote untuk gallery
const SLIDES = [
  { id: 1, src: '/images/photos/photo1.jpg', emoji: '📸', rotation: -2,
    quote: 'Aku suka foto ini karena senyummu di sini cantik banget.' },
  { id: 2, src: '/images/photos/photo2.jpg', emoji: '😊', rotation: 1.5,
    quote: 'Entah kenapa, setiap lihat foto ini aku selalu ikut senyum.' },
  { id: 3, src: '/images/photos/photo3.jpg', emoji: '✨', rotation: -1,
    quote: 'Aku harap kamu selalu sebahagia ini.' },
  { id: 4, src: '/images/photos/photo4.jpg', emoji: '🌸', rotation: 2,
    quote: 'Menurutku, ini salah satu foto tercantikmu.' },
  { id: 5, src: '/images/photos/photo5.jpg', emoji: '💕', rotation: -1.5,
    quote: 'Terima kasih sudah hadir dan memberi banyak warna dalam hidupku.' },
]

// Pesan typewriter untuk reveal
const REVEAL_MESSAGES = [
  'Setelah melihat semua kenangan ini...',
  'Aku sadar kalau hadiah terindah yang pernah aku dapatkan...',
  'adalah bisa mengenalmu.',
  'Selamat ulang tahun ❤️',
  "I've Always Loved You.",
]

// Floating particles — CSS only
function FloatingParticles() {
  const particles = useMemo(() => Array.from({ length: 10 }, (_, i) => ({
    id: i,
    emoji: HEART_EMOJIS[i % HEART_EMOJIS.length],
    left: `${Math.random() * 100}%`,
    size: 12 + Math.random() * 10,
    duration: 10 + Math.random() * 8,
    delay: Math.random() * 10,
    opacity: 0.12 + Math.random() * 0.15,
  })), [])

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map(p => (
        <span
          key={p.id}
          className="floating-heart"
          style={{
            left: p.left,
            bottom: '-5%',
            fontSize: `${p.size}px`,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            opacity: p.opacity,
          }}
        >
          {p.emoji}
        </span>
      ))}
    </div>
  )
}

// Hook untuk getar HP
function useVibrate() {
  return useCallback(() => {
    if (navigator.vibrate) navigator.vibrate(200)
  }, [])
}

// Deteksi mobile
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

// Komponen foto polaroid
function PolaroidPhoto({ slide, isActive }) {
  const [imgError, setImgError] = useState(false)

  return (
    <div className={`polaroid-card mx-auto transition-all duration-500 ${isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
      style={{ transform: `rotate(${slide.rotation}deg)`, maxWidth: '280px' }}>
      <div className="w-full aspect-square bg-gray-50 flex items-center justify-center overflow-hidden rounded-sm">
        {!imgError ? (
          <img
            src={slide.src}
            alt={slide.quote}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="text-center py-10">
            <span className="text-5xl block mb-2">{slide.emoji}</span>
            <span className="text-xs text-gray-400 font-poppins">foto {slide.id}</span>
          </div>
        )}
      </div>
    </div>
  )
}

// Reveal page — photo slider + quote + reveal akhir
export default function RevealPage() {
  const [phase, setPhase] = useState('idle')
  const [currentSlide, setCurrentSlide] = useState(0)
  const [direction, setDirection] = useState(0)
  const [quoteVisible, setQuoteVisible] = useState(false)
  const vibrate = useVibrate()
  const isMobile = useIsMobile()
  const hasConfettied = useRef(false)
  const confettiRef = useRef(null)
  const dragStartX = useRef(0)
  const quoteTimer = useRef(null)

  const { displayedTexts, isComplete } = useTypewriter(REVEAL_MESSAGES, 40, 1000)

  // Dynamic import confetti
  useEffect(() => {
    import('canvas-confetti').then(mod => {
      confettiRef.current = mod.default
    })
  }, [])

  // Trigger confetti saat typewriter selesai
  useEffect(() => {
    if (isComplete && !hasConfettied.current && confettiRef.current) {
      hasConfettied.current = true
      vibrate()
      setTimeout(() => {
        const defaults = {
          spread: 360, ticks: 100, gravity: 0, decay: 0.94,
          startVelocity: 25,
          colors: ['#FFB6C1', '#FF69B4', '#FF1493', '#DDA0DD', '#E6E6FA', '#f472b6'],
        }
        confettiRef.current({ ...defaults, particleCount: 50, scalar: 1.2, shapes: ['circle'] })
        setTimeout(() => confettiRef.current({ ...defaults, particleCount: 30, scalar: 0.8, shapes: ['circle'] }), 200)
        setTimeout(() => confettiRef.current({ ...defaults, particleCount: 20, scalar: 1, shapes: ['circle'] }), 400)
      }, 300)
    }
  }, [isComplete, vibrate])

  // Hearts untuk reveal phase
  const heartCount = isMobile ? 8 : 15
  const hearts = useMemo(() => Array.from({ length: heartCount }, (_, i) => ({
    id: i,
    delay: Math.random() * 1.5,
    x: 5 + Math.random() * 90,
    size: 16 + Math.random() * 20,
    emoji: HEART_EMOJIS[i % HEART_EMOJIS.length],
    drift: (Math.random() - 0.5) * 60,
  })), [heartCount])

  // Show quote dengan delay
  useEffect(() => {
    setQuoteVisible(false)
    clearTimeout(quoteTimer.current)
    quoteTimer.current = setTimeout(() => setQuoteVisible(true), 200)
    return () => clearTimeout(quoteTimer.current)
  }, [currentSlide, phase])

  // Navigation
  const goNext = useCallback(() => {
    if (currentSlide < SLIDES.length - 1) {
      setDirection(1)
      setCurrentSlide(prev => prev + 1)
    }
  }, [currentSlide])

  const goPrev = useCallback(() => {
    if (currentSlide > 0) {
      setDirection(-1)
      setCurrentSlide(prev => prev - 1)
    }
  }, [currentSlide])

  // Keyboard
  useEffect(() => {
    if (phase !== 'gallery') return
    const handleKey = (e) => {
      if (e.key === 'ArrowRight') goNext()
      else if (e.key === 'ArrowLeft') goPrev()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [phase, goNext, goPrev])

  // Swipe
  const handleTouchStart = (e) => { dragStartX.current = e.touches[0].clientX }
  const handleTouchEnd = (e) => {
    const diff = dragStartX.current - e.changedTouches[0].clientX
    if (Math.abs(diff) > 50) {
      if (diff > 0) goNext()
      else goPrev()
    }
  }

  const handleOpenGift = () => {
    if (phase !== 'idle') return
    setPhase('opening')
    vibrate()
    setTimeout(() => setPhase('gallery'), 800)
  }

  const handleLastPhoto = () => {
    setPhase('reveal')
  }

  const isLastSlide = currentSlide === SLIDES.length - 1
  const isDark = phase === 'idle' || phase === 'opening'

  return (
    <div className="flex flex-col min-h-dvh relative overflow-hidden"
      style={{
        background: isDark
          ? 'linear-gradient(180deg, #0a0a1a 0%, #1a1030 40%, #0a0a1a 100%)'
          : 'linear-gradient(180deg, #fdf2f8 0%, #fff1f2 50%, #fdf4ff 100%)',
        transition: 'background 0.8s ease',
      }}
    >
      {/* Floating particles — hanya di pastel bg */}
      {!isDark && <FloatingParticles />}

      {/* Bintang — hanya di dark bg */}
      {isDark && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 20 }, (_, i) => (
            <div key={i} className="star" style={{
              left: `${(i * 37 + 13) % 100}%`,
              top: `${(i * 53 + 7) % 100}%`,
              width: `${2 + (i % 3)}px`, height: `${2 + (i % 3)}px`,
              animationDuration: `${2 + (i % 4)}s`,
              animationDelay: `${(i * 0.7) % 3}s`,
            }} />
          ))}
        </div>
      )}

      {/* Radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full pointer-events-none"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(192,132,252,0.1) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(244,114,182,0.08) 0%, transparent 70%)',
        }}
      />

      {/* Hati jatuh — reveal phase */}
      {phase === 'reveal' && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          {hearts.map(h => (
            <span key={h.id} className="falling-heart" style={{
              left: `${h.x}%`, fontSize: `${h.size}px`,
              animationDelay: `${h.delay}s`, '--drift': `${h.drift}px`,
            }}>{h.emoji}</span>
          ))}
        </div>
      )}

      {/* ===== IDLE — Gift Box ===== */}
      {phase === 'idle' && (
        <div className="flex-1 flex flex-col items-center justify-center px-6 relative z-10">
          <div className="space-y-6 animate-fade-in-scale text-center">
            <div className="animate-float cursor-pointer select-none" onClick={handleOpenGift}>
              <span className="text-7xl md:text-8xl drop-shadow-[0_0_25px_rgba(192,132,252,0.4)]">🎁</span>
            </div>
            <p className="text-white/60 text-sm md:text-base font-poppins font-light italic">
              &ldquo;ini hadiah terakhir.&rdquo;
            </p>
            <button onClick={handleOpenGift} className="btn-primary">Buka</button>
          </div>
        </div>
      )}

      {/* ===== OPENING — Gift Explodes ===== */}
      {phase === 'opening' && (
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-gift-explode text-7xl md:text-8xl">🎁</div>
        </div>
      )}

      {/* ===== GALLERY — Photo Slider + Quote ===== */}
      {phase === 'gallery' && (
        <div className="flex-1 flex flex-col relative z-10"
          onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>

          {/* Counter */}
          <div className="text-center pt-6 pb-2">
            <span className="text-xs font-poppins text-gray-400 tracking-wider">
              {currentSlide + 1} / {SLIDES.length}
            </span>
          </div>

          {/* Area Foto — 70% */}
          <div className="flex-[7] flex items-center justify-center px-6 min-h-0">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentSlide}
                custom={direction}
                initial={{ opacity: 0, x: direction > 0 ? 120 : -120 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction > 0 ? -120 : 120 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                className="w-full"
              >
                <PolaroidPhoto slide={SLIDES[currentSlide]} isActive={true} />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Area Quote — 20% */}
          <div className="flex-[2] flex items-center justify-center px-8 min-h-0">
            <div className={`text-center transition-all duration-500 ${quoteVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
              <p className="font-poppins text-sm md:text-base text-gray-600 italic leading-relaxed max-w-xs mx-auto">
                &ldquo;{SLIDES[currentSlide].quote}&rdquo;
              </p>
            </div>
          </div>

          {/* Area Navigasi — 10% */}
          <div className="flex-[1] flex flex-col items-center justify-center gap-3 pb-6 min-h-0">
            {/* Arrows + Dots */}
            <div className="flex items-center gap-4">
              <button onClick={goPrev} disabled={currentSlide === 0}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                  currentSlide === 0 ? 'bg-pink-100 text-pink-300 cursor-not-allowed' : 'bg-white/80 text-pink-400 hover:bg-white shadow-deep'
                }`}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>

              <div className="flex gap-2">
                {SLIDES.map((_, i) => (
                  <div key={i} className="h-2 rounded-full transition-all duration-300"
                    style={{
                      width: i === currentSlide ? 16 : 6,
                      backgroundColor: i === currentSlide ? '#f472b6' : '#f3d1e0',
                    }} />
                ))}
              </div>

              {isLastSlide ? (
                <button onClick={handleLastPhoto}
                  className="btn-primary !py-2 !px-5 !text-sm">
                  Lanjut ❤️
                </button>
              ) : (
                <button onClick={goNext}
                  className="w-10 h-10 rounded-full flex items-center justify-center bg-white/80 text-pink-400 hover:bg-white shadow-deep transition-all">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </button>
              )}
            </div>

            <p className="text-[10px] text-gray-300 font-poppins">
              {isMobile ? 'Geser untuk navigasi' : '← → untuk navigasi'}
            </p>
          </div>
        </div>
      )}

      {/* ===== REVEAL — Fullscreen Photo + Typewriter ===== */}
      {phase === 'reveal' && (
        <div className="flex-1 flex flex-col items-center justify-center px-6 relative z-10">
          {/* Fullscreen photo */}
          <div className="mb-8 animate-photo-enter">
            <div className="rounded-2xl overflow-hidden shadow-deep mx-auto" style={{ maxWidth: '300px' }}>
              <div className="w-full aspect-square bg-gray-50 flex items-center justify-center">
                <img
                  src={SLIDES[SLIDES.length - 1].src}
                  alt="Foto terakhir"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Typewriter */}
          <div className="w-full max-w-md">
            <div className="space-y-4 md:space-y-5 mb-8">
              {displayedTexts.map((text, i) => (
                <div key={i} className={`transition-opacity duration-500 ${text ? 'opacity-100' : 'opacity-0'}`}>
                  <p className={`font-poppins text-center leading-relaxed ${
                    i === REVEAL_MESSAGES.length - 1 && text
                      ? 'text-xl md:text-3xl font-semibold'
                      : i === REVEAL_MESSAGES.length - 2 && text
                        ? 'text-base md:text-lg font-medium text-gray-700'
                        : 'text-sm md:text-base font-light text-gray-600 italic'
                  }`}>
                    {i >= REVEAL_MESSAGES.length - 2 && text
                      ? <span className="gradient-text">{text}</span>
                      : text
                    }
                  </p>
                  {i === displayedTexts.length - 1 && !isComplete && text && (
                    <span className="typewriter-cursor" />
                  )}
                </div>
              ))}
            </div>

            {isComplete && (
              <div className="flex justify-center gap-3 mt-4 animate-slide-up">
                {(isMobile ? ['❤️', '💕', '💗', '💖', '🤍'] : HEART_EMOJIS).map((h, i) => (
                  <span key={i} className="text-xl md:text-2xl floating-deco-slow"
                    style={{ animationDelay: `${i * 0.15}s`, filter: 'drop-shadow(0 2px 4px rgba(244,114,182,0.3))' }}>
                    {h}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
