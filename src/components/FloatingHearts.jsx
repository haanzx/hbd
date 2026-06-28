import { useMemo } from 'react'

// Hati-hati yang bergerak naik sebagai dekorasi background
// mouseOffset: untuk parallax di desktop
export default function FloatingHearts({ count = 15, mouseOffset = 0 }) {
  const hearts = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      emoji: ['❤️', '💕', '💗', '💖', '🤍', '💜'][i % 6],
      left: `${Math.random() * 100}%`,
      size: 12 + Math.random() * 16,
      duration: 8 + Math.random() * 10,
      delay: Math.random() * 10,
      opacity: 0.15 + Math.random() * 0.2,
      // Parallax factor (0-1) — hearts di bagian berbeda bergerak dengan kecepatan berbeda
      parallaxFactor: 0.5 + Math.random() * 0.5,
    }))
  }, [count])

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {hearts.map(h => (
        <span
          key={h.id}
          className="floating-heart"
          style={{
            left: h.left,
            bottom: '-5%',
            fontSize: `${h.size}px`,
            animationDuration: `${h.duration}s`,
            animationDelay: `${h.delay}s`,
            opacity: h.opacity,
            // Parallax: hati bergerak horizontal mengikuti mouse (desktop only)
            transform: `translateX(${mouseOffset * h.parallaxFactor * 0.3}px)`,
          }}
        >
          {h.emoji}
        </span>
      ))}
    </div>
  )
}
