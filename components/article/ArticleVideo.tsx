'use client'

import { useEffect, useRef, useState } from 'react'

import usePrefersReducedMotion from '@/hooks/usePrefersReducedMotion'
import { cn } from '@/lib/utils'

type ArticleVideoProps = {
  src: string
  poster?: string
  alt?: string
  className?: string
  loop?: boolean
  muted?: boolean
}

/**
 * Autoplays while on screen (unless the reader prefers reduced motion) and uses the browser's
 * native controls, which appear on hover. Once the reader pauses it, scrolling away and back
 * doesn't start it again.
 */
export default function ArticleVideo({
  src,
  poster,
  alt = '',
  className,
  loop = true,
  muted = true,
}: ArticleVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [visible, setVisible] = useState(false)
  const userPaused = useRef(false)
  const pausingForScroll = useRef(false)
  const { reduced, ready } = usePrefersReducedMotion()

  useEffect(() => {
    const node = videoRef.current
    if (!node) {
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(Boolean(entry?.isIntersecting))
      },
      { threshold: 0.35 }
    )

    const onPause = () => {
      if (pausingForScroll.current) {
        pausingForScroll.current = false
        return
      }
      if (!node.ended) userPaused.current = true
    }
    const onPlay = () => {
      userPaused.current = false
    }

    observer.observe(node)
    node.addEventListener('pause', onPause)
    node.addEventListener('play', onPlay)
    return () => {
      observer.disconnect()
      node.removeEventListener('pause', onPause)
      node.removeEventListener('play', onPlay)
    }
  }, [])

  useEffect(() => {
    const node = videoRef.current
    if (!node || !ready) {
      return
    }

    // Scrolling away pauses for everyone, including readers who started it by hand.
    if (!visible) {
      if (!node.paused) {
        pausingForScroll.current = true
        node.pause()
      }
      return
    }

    if (reduced || userPaused.current) {
      return
    }

    void node.play().catch(() => {
      // Autoplay blocked: the native controls are there to start it.
    })
  }, [ready, reduced, visible])

  return (
    <div className={cn('article-video', className)}>
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        aria-label={alt || undefined}
        className="article-video__el"
        playsInline
        muted={muted}
        loop={loop}
        preload="metadata"
        controls
      />
    </div>
  )
}
