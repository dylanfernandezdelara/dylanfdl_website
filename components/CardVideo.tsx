'use client'

import { useEffect, useRef, useSyncExternalStore } from 'react'

import { cn } from '@/lib/utils'

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

function subscribeReducedMotion(onChange: () => void): () => void {
  const query = window.matchMedia(reducedMotionQuery)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/** Server render and first hydration assume reduced motion, so the still image ships first. */
function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => true,
  )
}

function ignoreAutoplayBlockedError(): void {}

type CardVideoProps = {
  src: string
  webmSrc?: string
  poster?: string
  className?: string
}

/**
 * Muted looping card video, the card's primary media on every viewport. The still image is
 * its poster, so it shows until the first frame plays; under reduced motion the video is not
 * rendered at all and the still image underneath is all that shows. Pauses while off screen.
 */
export default function CardVideo({ src, webmSrc, poster, className }: CardVideoProps) {
  const reducedMotion = usePrefersReducedMotion()
  const videoRef = useRef<HTMLVideoElement | null>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return undefined
    // React sets `muted` only as a property; iOS checks the attribute before allowing autoplay.
    video.muted = true
    video.setAttribute('muted', '')
    if (typeof IntersectionObserver === 'undefined') return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            video.play().catch(ignoreAutoplayBlockedError)
          } else {
            video.pause()
          }
        }
      },
      { threshold: 0.01 },
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [reducedMotion])

  if (reducedMotion) return null

  return (
    <video
      ref={videoRef}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      poster={poster}
      aria-hidden
      tabIndex={-1}
      className={cn(className, 'transition-transform duration-500 ease-out')}
    >
      {webmSrc ? <source src={webmSrc} type="video/webm" /> : null}
      <source src={src} type="video/mp4" />
    </video>
  )
}
