import { useState, useMemo, useEffect } from 'react'
import FloatingHearts from './FloatingHearts'

// Generate stars with seeded positions
function generateStars(count) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: `${(i * 37 + 13) % 100}%`,
    top: `${(i * 53 + 7) % 100}%`,
    size: 2 + (i % 3),
    duration: 2 + (i % 4),
    delay: (i * 0.7) % 3,
  }))
}

// Opening screen — langit malam dengan bintang, partikel hati, kado besar
export default function OpeningScreen({ onComplete }) {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    setIsMobile(window.innerWidth < 640)
  }, [])

  const starCount = isMobile ? 20 : 40
  const stars = useMemo(() => generateStars(starCount), [starCount])

  return (
    <div className="flex flex-col items-center justify-center min-h-dvh px-6 md:px-12 relative overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #0a0a1a 0%, #1a1030 30%, #2d1b4e 60%, #1a1030 100%)',
      }}
    >
      {/* Radial glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 md:w-[500px] md:h-[500px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(244,114,182,0.12) 0%, transparent 70%)',
        }}
      />

      {/* Floating hearts — dikurangi di mobile */}
      <FloatingHearts count={isMobile ? 5 : 10} />

      {/* Bintang-bintang kecil — CSS only */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {stars.map(s => (
          <div
            key={s.id}
            className="star"
            style={{
              left: s.left,
              top: s.top,
              width: `${s.size}px`,
              height: `${s.size}px`,
              animationDuration: `${s.duration}s`,
              animationDelay: `${s.delay}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 text-center">
        {/* Kado besar — CSS animation */}
        <div className="mb-8 animate-fade-in-scale">
          <div className="animate-float relative inline-block">
            <div className="absolute inset-0 rounded-full bg-pink-400/20 blur-3xl scale-150" />
            <span className="relative text-8xl md:text-9xl drop-shadow-[0_0_30px_rgba(244,114,182,0.5)]">
              🎁
            </span>
          </div>
        </div>

        {/* Teks */}
        <div className="animate-fade-in-up" style={{ animationDelay: '0.5s', animationFillMode: 'both' }}>
          <p className="text-white/70 text-lg md:text-xl font-poppins font-light mb-3 italic">
            &ldquo;aku punya hadiah spesial buat seseorang...&rdquo;
          </p>
        </div>

        {/* Tombol */}
        <div className="animate-fade-in" style={{ animationDelay: '1.2s', animationFillMode: 'both' }}>
          <button onClick={onComplete} className="btn-primary mt-6">
            Buka Hadiah
          </button>
        </div>
      </div>
    </div>
  )
}
