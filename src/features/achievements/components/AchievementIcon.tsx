// src/features/achievements/components/AchievementIcon.tsx
import { useState } from 'react'
import { Award, Lock } from 'lucide-react'

interface Props {
  icon: string
  title: string
  unlocked: boolean
  size?: 'sm' | 'md'
}

/**
 * One artwork per achievement; locked ones reuse it greyed out. Falls back to a generic award
 * glyph when the URL is blank (starter catalogue) or fails to load.
 */
export function AchievementIcon({ icon, title, unlocked, size = 'md' }: Props) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const showImage = Boolean(icon) && failedSrc !== icon
  const box = size === 'md' ? 'h-14 w-14' : 'h-10 w-10'

  return (
    <span
      className={`relative grid shrink-0 place-items-center overflow-hidden rounded-2xl ${box} ${
        unlocked ? 'bg-accent/20 text-accent' : 'bg-muted text-muted-foreground'
      }`}
    >
      {showImage ? (
        <img
          src={icon}
          alt=""
          loading="lazy"
          onError={() => setFailedSrc(icon)}
          className={`h-full w-full object-contain p-1.5 ${unlocked ? '' : 'opacity-50 grayscale'}`}
        />
      ) : (
        <Award size={size === 'md' ? 26 : 18} aria-hidden />
      )}
      {!unlocked && (
        <span className="absolute bottom-0.5 right-0.5 grid h-4 w-4 place-items-center rounded-full bg-background text-muted-foreground">
          <Lock size={9} aria-hidden />
        </span>
      )}
      <span className="sr-only">{title}</span>
    </span>
  )
}
