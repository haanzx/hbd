import useTypewriter from '../hooks/useTypewriter'

// CluePage — surat putih dengan typewriter perlahan
export default function CluePage({ onComplete }) {
  const messages = [
    'orang yang akan menerima hadiah ini...',
    'punya senyum yang sangat cantik.',
    'dan selalu berhasil membuat hariku lebih baik.',
  ]

  const { displayedTexts, isComplete } = useTypewriter(messages, 45, 1200)

  return (
    <div className="flex flex-col items-center justify-center min-h-dvh px-8 md:px-16 relative overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #faf5f0 0%, #f5ede4 50%, #faf5f0 100%)',
      }}
    >
      {/* Paper texture overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-30"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(139,69,19,0.05) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Surat */}
      <div className="relative z-10 max-w-sm md:max-w-lg w-full">
        {/* Header surat */}
        <div className="text-center mb-10">
          <div className="w-16 h-px mx-auto mb-4 bg-gradient-to-r from-transparent via-amber-300 to-transparent" />
          <p className="text-amber-600/40 font-poppins text-xs tracking-widest uppercase">
            selembar catatan
          </p>
        </div>

        {/* Isi surat — typewriter */}
        <div className="space-y-6 md:space-y-8 mb-12">
          {displayedTexts.map((text, i) => (
            <div
              key={i}
              className={`transition-opacity duration-500 ${text ? 'opacity-100' : 'opacity-0'}`}
            >
              <p className={`font-poppins text-center leading-relaxed italic ${
                i === messages.length - 1 && text
                  ? 'text-xl md:text-2xl font-medium text-amber-800'
                  : 'text-base md:text-lg font-light text-gray-600'
              }`}>
                {text}
                {i === displayedTexts.length - 1 && !isComplete && text && (
                  <span className="typewriter-cursor" />
                )}
              </p>
            </div>
          ))}
        </div>

        {/* Tombol setelah selesai */}
        {isComplete && (
          <div className="text-center animate-slide-up">
            <button onClick={onComplete} className="btn-primary">
              Siapa ya?
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
