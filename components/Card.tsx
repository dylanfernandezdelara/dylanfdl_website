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

export type CardProps = {
  title: string
  href: string
  external?: boolean
  imageSrc?: string
  /**
   * Set when the image already carries its own matte (this colour). The media is
   * scaled up to crop that matte so the card's shared matte frames it instead.
   */
  imageMatte?: string
  /** Muted loop shown over the image; the image stays as poster and fallback. */
  videoSrc?: string
}

export default function Card({
  title,
  href,
  external = false,
  imageSrc,
  imageMatte,
  videoSrc,
}: CardProps) {
  const inner = (
    <>
      <div className="rounded-[10px] bg-bg2 p-4">
        <div className="relative aspect-video w-full overflow-hidden rounded bg-bg4">
          <div className={cn('absolute inset-0', imageMatte && 'scale-[1.24]')}>
            {imageSrc ? (
              // Static file at a fixed aspect frame; plain img keeps the grid free of loader config.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageSrc}
                alt=""
                loading="lazy"
                decoding="async"
                className={cn(mediaImageClassName, 'object-cover')}
              />
            ) : null}
            {videoSrc ? (
              <CardVideo
                src={videoSrc}
                poster={imageSrc}
                className={cn(mediaImageClassName, 'object-cover')}
              />
            ) : null}
          </div>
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
