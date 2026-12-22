'use client'

import { useEffect, useRef, useState, type RefObject } from 'react'

import { afterPageLoad } from '@/lib/afterPageLoad'

type CardVideoProps = {
  src: string
  className?: string
  /** Start from the HTML, before hydration; for the card most likely on screen at page load. */
  eager?: boolean
}

function ignoreAutoplayBlockedError(): void {}

/** Runs `callback` once the still under the video has loaded or failed. Returns a cancel function. */
function afterStillLoads(video: HTMLVideoElement, callback: () => void): () => void {
  const still = video.parentElement?.querySelector('img')
  if (!still || still.complete) {
    callback()
    return () => {}
  }

  still.addEventListener('load', callback, { once: true })
  still.addEventListener('error', callback, { once: true })
  return () => {
    still.removeEventListener('load', callback)
    still.removeEventListener('error', callback)
  }
}

function useAttachAndPlayVideoWhenVisible(
  videoRef: RefObject<HTMLVideoElement | null>,
  src: string,
  eager: boolean,
): boolean {
  const sourceAttachedRef = useRef(eager)
  const [sourceAttached, setSourceAttached] = useState(eager)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const attachSource = () => {
      if (sourceAttachedRef.current) return
      sourceAttachedRef.current = true
      video.src = src
      setSourceAttached(true)
      video.load()
    }

    const play = () => {
      video.play().catch(ignoreAutoplayBlockedError)
    }

    const playWhenReady = () => {
      if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        play()
      } else {
        video.addEventListener('loadeddata', play, { once: true })
      }
    }

    if (typeof IntersectionObserver === 'undefined') {
      attachSource()
      playWhenReady()
      return
    }

    let observer: IntersectionObserver | undefined
    const observe = (rootMargin: string) => {
      observer?.disconnect()
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              attachSource()
              playWhenReady()
            } else {
              video.removeEventListener('loadeddata', play)
              video.pause()
            }
          }
        },
        { rootMargin, threshold: 0.01 },
      )
      observer.observe(video)
    }

    // Videos on screen go first; ones just below wait for the page to finish loading.
    const cancelStill = afterStillLoads(video, () => {
      if (document.readyState !== 'complete') observe('0px')
    })
    const cancelLoad = afterPageLoad(() => observe('200px 0px'))

    return () => {
      cancelStill()
      cancelLoad()
      observer?.disconnect()
      video.removeEventListener('loadeddata', play)
    }
  }, [src, videoRef])

  return sourceAttached
}

/** Transparent until its first frame, so the card's still image shows through while it loads. */
export default function CardVideo({ src, className, eager = false }: CardVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  // Fixed at mount: the source is set once, here or when the card comes on screen.
  const [startEager] = useState(eager)
  const sourceAttached = useAttachAndPlayVideoWhenVisible(videoRef, src, startEager)

  return (
    <video
      ref={videoRef}
      src={startEager ? src : undefined}
      autoPlay={startEager}
      muted
      loop
      playsInline
      preload={startEager ? 'auto' : 'none'}
      className={className}
      data-source-attached={sourceAttached ? 'true' : undefined}
    />
  )
}
