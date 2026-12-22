'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

import usePrefersReducedMotion from '@/hooks/usePrefersReducedMotion'
import { afterPageLoad } from '@/lib/afterPageLoad'
import { ARTICLE_MEDIA_SIZES } from '@/lib/articleMedia'
import { cn } from '@/lib/utils'

type ArticleVideoProps = {
  src: string
  poster?: string
  alt?: string
  className?: string
  loop?: boolean
  muted?: boolean
  /** Load the poster first; for a video at the top of the article. */
  priority?: boolean
}

/**
 * Autoplays while on screen (unless the reader prefers reduced motion). The clips are silent
 * loops, so instead of the browser's control bar there is one small pause/play button: shown
 * on hover or focus, and always while paused. Once the reader pauses it, scrolling away and
 * back doesn't start it again.
 */
export default function ArticleVideo({
  src,
  poster,
  alt = '',
  className,
  loop = true,
  muted = true,
  priority = false,
}: ArticleVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [visible, setVisible] = useState(false)
  const [paused, setPaused] = useState(true)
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
        setPaused(true)
        return
      }
      setPaused(true)
      if (!node.ended) userPaused.current = true
    }
    const onPlay = () => {
      setPaused(false)
      userPaused.current = false
    }

    const cancelObserve = afterPageLoad(() => observer.observe(node))
    node.addEventListener('pause', onPause)
    node.addEventListener('play', onPlay)
    return () => {
      cancelObserve()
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

  const togglePlayback = () => {
    const node = videoRef.current
    if (!node) return
    if (node.paused) {
      void node.play().catch(() => {})
    } else {
      node.pause()
    }
  }

  return (
    <div className={cn('article-video', paused && 'is-paused', className)}>
      {/* Under the video, which is transparent until its first frame. Unlike the poster
          attribute, this gets resized for the screen. */}
      {poster ? (
        <Image
          src={poster}
          alt=""
          fill
          sizes={ARTICLE_MEDIA_SIZES}
          priority={priority}
          fetchPriority={priority ? 'high' : undefined}
          className="object-cover"
        />
      ) : null}
      <video
        ref={videoRef}
        src={src}
        aria-label={alt || undefined}
        className="article-video__el"
        playsInline
        muted={muted}
        loop={loop}
        preload={poster ? 'none' : 'metadata'}
      />
      <button
        type="button"
        className="article-video__toggle"
        onClick={togglePlayback}
        aria-label={paused ? 'Play video' : 'Pause video'}
      >
        {paused ? (
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M5 3.5v9l7.5-4.5z" fill="currentColor" />
          </svg>
        ) : (
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M4.5 3.5h2.5v9H4.5zM9 3.5h2.5v9H9z" fill="currentColor" />
          </svg>
        )}
      </button>
    </div>
  )
}
