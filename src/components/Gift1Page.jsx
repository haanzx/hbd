import { useState } from 'react'

// Kado pertama — bergoyang, pita lepas, kartu muncul
export default function Gift1Page({ onComplete }) {
  const [phase, setPhase] = useState('idle')
  const [showCard, setShowCard] = useState(false)
  const [isMobile] = useState(() => window.innerWidth < 640)

  const handleOpen = () => {
    if (phase !== 'idle') return
    setPhase('shaking')
    setTimeout(() => {
      setPhase('revealed')
      setTimeout(() => setShowCard(true), 400)
    }, 600)
  }

  const starCount = isMobile ? 15 : 30

  return (
    <div className="flex flex-col items-center justify-center min-h-dvh px-6 md:px-12 relative overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #0a0a1a 0%, #1a1030 30%, #2d1b4e 60%, #1a1030 100%)',
      }}
    >
      {/* Bintang — CSS only */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: starCount }, (_, i) => (
          <div
            key={i}
            className="star"
            style={{
              left: `${(i * 37 + 13) % 100}%`,
              top: `${(i * 53 + 7) % 100}%`,
              width: `${2 + (i % 3)}px`,
              height: `${2 + (i % 3)}px`,
              animationDuration: `${2 + (i % 4)}s`,
              animationDelay: `${(i * 0.7) % 3}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 text-center">
        {/* Kado */}
        {phase !== 'revealed' && (
          <div
            className={`mb-8 cursor-pointer select-none ${phase === 'shaking' ? 'animate-shake' : 'animate-float'}`}
            onClick={handleOpen}
          >
            <span className="text-8xl md:text-9xl drop-shadow-[0_0_30px_rgba(244,114,182,0.5)]">
              🎁
            </span>
          </div>
        )}

        {/* Teks idle */}
        {phase === 'idle' && (
          <div className="animate-fade-in-up">
            <p className="text-white/70 text-lg md:text-xl font-poppins font-light mb-8">
              Hadiah pertama sudah di depanmu
            </p>
            <button onClick={handleOpen} className="btn-primary">
              Buka Hadiah
            </button>
          </div>
        )}

        {/* Kartu muncul */}
        {showCard && (
          <div className="glass-strong rounded-3xl px-8 py-8 max-w-xs md:max-w-md mx-auto animate-slide-up">
            <div className="mb-4">
              <span className="text-4xl">💌</span>
            </div>
            <p className="text-white text-base md:text-lg font-poppins font-light mb-3 italic leading-relaxed">
              &ldquo;hadiah ini nggak bisa didapat dengan mudah.&rdquo;
            </p>
            <p className="text-white/50 text-sm font-poppins font-light mb-8">
              ada tantangan yang harus kamu selesaikan dulu...
            </p>
            <button onClick={onComplete} className="btn-primary">
              Aku Siap
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
