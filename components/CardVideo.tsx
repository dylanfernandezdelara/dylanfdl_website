'use client'

import { useEffect, useRef } from 'react'

import { cn } from '@/lib/utils'

type CardVideoProps = {
  src: string
  poster?: string
  className?: string
}

function ignoreAutoplayBlockedError(): void {}

/**
 * Muted looping card video, MP4 only: the one format every browser plays.
 * The element is server-rendered, so the source is in the first paint and
 * nothing waits on hydration. The still image sits underneath as the poster
 * and fallback; under reduced motion CSS hides the video (.card-video in
 * globals.css) and the still is all that shows. Plays on screen, pauses off.
 */
export default function CardVideo({ src, poster, className }: CardVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return undefined
    // React sets `muted` only as a property; iOS checks the attribute before allowing autoplay.
    video.muted = true
    video.setAttribute('muted', '')

    const play = () => {
      video.play().catch(ignoreAutoplayBlockedError)
    }
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      play()
    } else {
      video.addEventListener('loadeddata', play, { once: true })
    }

    if (typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            play()
          } else {
            video.pause()
          }
        }
      },
      { rootMargin: '200px 0px', threshold: 0.01 },
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [])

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
      className={cn(className, 'card-video transition-transform duration-500 ease-out')}
    >
      <source src={src} type="video/mp4" />
    </video>
  )
}
