import { useState } from 'react'

// Kado kedua — muncul lagi, lebih kecil
export default function Gift2Page({ onComplete }) {
  const [phase, setPhase] = useState('idle')
  const [isMobile] = useState(() => window.innerWidth < 640)

  const handleOpen = () => {
    if (phase !== 'idle') return
    setPhase('shrinking')
    setTimeout(() => setPhase('revealed'), 500)
  }

  const starCount = isMobile ? 12 : 25

  return (
    <div className="flex flex-col items-center justify-center min-h-dvh px-6 md:px-12 relative overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #1a1030 0%, #2d1b4e 40%, #1a1030 100%)',
      }}
    >
      {/* Bintang */}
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

      {/* Radial glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 md:w-96 md:h-96 rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(192,132,252,0.12) 0%, transparent 70%)',
        }}
      />

      <div className="relative z-10 text-center">
        {/* Kado — lebih kecil */}
        {phase !== 'revealed' && (
          <div
            className={`mb-8 cursor-pointer select-none ${
              phase === 'shrinking' ? 'animate-gift-explode' : 'animate-float'
            }`}
            onClick={handleOpen}
          >
            <span className="text-6xl md:text-7xl drop-shadow-[0_0_25px_rgba(192,132,252,0.5)]">
              🎁
            </span>
          </div>
        )}

        {/* Teks idle */}
        {phase === 'idle' && (
          <div className="animate-fade-in-up">
            <p className="text-white/70 text-lg md:text-xl font-poppins font-light mb-2">
              Tunggu dulu...
            </p>
            <p className="text-white/50 text-sm md:text-base font-poppins font-light mb-8 italic">
              &ldquo;ternyata masih ada hadiah lain di dalamnya.&rdquo;
            </p>
            <button onClick={handleOpen} className="btn-primary">
              Buka Lagi
            </button>
          </div>
        )}

        {/* Pesan setelah terbuka */}
        {phase === 'revealed' && (
          <div className="space-y-6 animate-fade-in-scale">
            <span className="text-5xl inline-block">✨</span>
            <p className="text-white text-lg md:text-xl font-poppins font-light italic">
              &ldquo;dan sepertinya kamu mulai menebak...&rdquo;
            </p>
            <div>
              <button onClick={onComplete} className="btn-primary">
                Lanjut
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
