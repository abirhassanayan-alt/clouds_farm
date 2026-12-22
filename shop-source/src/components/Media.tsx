import { useState } from 'react'
import { useLang } from '../lib/lang'
import type { MediaItem, Ratio } from '../data/farmMedia'
import { useImg } from '../store/store'

// Literal class names so Tailwind can see them. Aspect ratio is locked: swapping the file never shifts layout.
const RATIO: Record<Ratio, string> = { video: 'aspect-[16/9]', portrait: 'aspect-[4/5]', square: 'aspect-square' }

export function Media({ item, ratio, className = '', eager = false }: { item: MediaItem; ratio: Ratio; className?: string; eager?: boolean }) {
  const { l } = useLang()
  const [bad, setBad] = useState(false)
  const src = useImg(item.src)
  return (
    <div className={`relative w-full overflow-hidden bg-gradient-to-br from-forest2 to-forest ${RATIO[ratio]} ${className}`}>
      {!bad && (
        <img src={src} alt={l(item.alt)} loading={eager ? 'eager' : 'lazy'} decoding="async"
          onError={() => setBad(true)} className="absolute inset-0 h-full w-full object-cover" />
      )}
    </div>
  )
}
