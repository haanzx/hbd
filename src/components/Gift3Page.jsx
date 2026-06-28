import { useState } from 'react'

// Kado ketiga — kotak terbuka, foto pertama muncul
export default function Gift3Page({ onComplete }) {
  const [phase, setPhase] = useState('idle')
  const [imgError, setImgError] = useState(false)
  const [isMobile] = useState(() => window.innerWidth < 640)

  const handleOpen = () => {
    if (phase !== 'idle') return
    setPhase('opening')
    setTimeout(() => setPhase('revealed'), 600)
  }

  const starCount = isMobile ? 10 : 20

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

      <div className="relative z-10 text-center w-full max-w-sm md:max-w-md">
        {/* Kado */}
        {phase === 'idle' && (
          <div className="animate-float cursor-pointer select-none" onClick={handleOpen}>
            <span className="text-5xl md:text-6xl drop-shadow-[0_0_20px_rgba(192,132,252,0.4)]">
              🎁
            </span>
          </div>
        )}

        {/* Idle text */}
        {phase === 'idle' && (
          <div className="animate-fade-in-up mt-8">
            <p className="text-white/60 text-sm md:text-base font-poppins font-light mb-6 italic">
              &ldquo;masih ada satu lagi...&rdquo;
            </p>
            <button onClick={handleOpen} className="btn-primary">
              Buka
            </button>
          </div>
        )}

        {/* Opening animation */}
        {phase === 'opening' && (
          <div className="animate-gift-explode text-5xl md:text-6xl">
            🎁
          </div>
        )}

        {/* Revealed — foto pertama */}
        {phase === 'revealed' && (
          <div className="space-y-6 animate-slide-up">
            <div className="book-photo-frame mx-auto" style={{ maxWidth: '280px' }}>
              <div className="w-full aspect-square bg-gray-50 flex items-center justify-center overflow-hidden">
                {!imgError ? (
                  <img
                    src="/images/photos/photo1.jpg"
                    alt="Foto pertama"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center py-8">
                    <span className="text-5xl block mb-2">📷</span>
                    <span className="text-xs text-gray-400 font-poppins">foto 1</span>
                  </div>
                )}
              </div>
            </div>

            <p className="text-white/60 text-sm md:text-base font-poppins font-light italic">
              &ldquo;mungkin kamu mulai menebaknya.&rdquo;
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
