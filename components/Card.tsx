import Image from 'next/image'
import Link from 'next/link'

import CardVideo from '@/components/CardVideo'
import { cn } from '@/lib/utils'

/*
 * Work card: every thumbnail sits inset on the same cream matte, then the title.
 * No category or date line: dates live on the writing pages, never the home page.
 * Hover only eases the media scale; text and layout stay still.
 */
const cardClassName =
  'group/card block text-inherit no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue'

const mediaImageClassName =
  'absolute inset-0 h-full w-full transition-transform duration-500 ease-out [@media(hover:hover)]:group-hover/card:scale-[1.02]'

/**
 * One column minus page and matte padding on phones; half the 52rem grid from 640px.
 * Plain vw: next/image can't read calc() and would list every width it knows.
 */
const mediaImageSizes = '(max-width: 639px) 85vw, 372px'

export type CardProps = {
  title: string
  href: string
  external?: boolean
  imageSrc?: string
  /** When set, the whole image is shown on this colour inside the inset instead of being cropped. */
  imageMatte?: string
  /** Muted loop shown over the image; the image stays as poster and fallback. */
  videoSrc?: string
  /** Load the image first and start the video from the HTML; for the card most likely to be on screen at page load. */
  priority?: boolean
}

export default function Card({
  title,
  href,
  external = false,
  imageSrc,
  imageMatte,
  videoSrc,
  priority = false,
}: CardProps) {
  const inner = (
    <>
      <div className="rounded-[10px] bg-bg2 p-4">
        <div
          className={cn('relative aspect-video w-full overflow-hidden rounded', !imageMatte && 'bg-bg4')}
          style={imageMatte ? { backgroundColor: imageMatte } : undefined}
        >
          {imageSrc ? (
            <Image
              src={imageSrc}
              alt=""
              fill
              sizes={mediaImageSizes}
              priority={priority}
              fetchPriority={priority ? 'high' : undefined}
              className={cn(mediaImageClassName, imageMatte ? 'object-contain' : 'object-cover')}
            />
          ) : null}
          {videoSrc ? (
            <CardVideo
              src={videoSrc}
              eager={priority}
              className={cn(mediaImageClassName, 'object-cover')}
            />
          ) : null}
        </div>
      </div>
      <div className="mt-3 text-sm font-medium leading-6">
        <span className="block text-fg0">{title}</span>
      </div>
    </>
  )

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cardClassName}>
        {inner}
        <span className="sr-only"> (opens in new tab)</span>
      </a>
    )
  }

  return (
    <Link href={href} prefetch className={cardClassName}>
      {inner}
    </Link>
  )
}
