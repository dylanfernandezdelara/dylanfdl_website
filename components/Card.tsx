import Link from 'next/link'

import CardVideo from '@/components/CardVideo'
import { cn } from '@/lib/utils'

/*
 * Work card: a 16:9 media frame, then the title. No category or date line.
 * No surface fill, outline box, or corner radius; the media carries the card.
 * Hover only eases the media scale; text and layout stay still.
 */
const cardClassName =
  'group/card block text-inherit no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue'

const mediaImageClassName =
  'absolute inset-0 h-full w-full transition-transform duration-500 ease-out motion-reduce:transition-none [@media(hover:hover)]:group-hover/card:scale-[1.02]'

export type CardProps = {
  title: string
  href: string
  external?: boolean
  imageSrc?: string
  /** When set, the whole image is shown on this colour instead of being cropped. */
  imageMatte?: string
  /** Muted loop shown over the image; the image stays as poster and reduced-motion fallback. */
  videoSrc?: string
  videoWebmSrc?: string
}

export default function Card({
  title,
  href,
  external = false,
  imageSrc,
  imageMatte,
  videoSrc,
  videoWebmSrc,
}: CardProps) {
  const inner = (
    <>
      <div
        className={cn('relative aspect-video w-full overflow-hidden', !imageMatte && 'bg-bg2')}
        style={imageMatte ? { backgroundColor: imageMatte } : undefined}
      >
        {imageSrc ? (
          // Static file at a fixed aspect frame; plain img keeps the grid free of loader config.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageSrc}
            alt=""
            loading="lazy"
            decoding="async"
            className={cn(mediaImageClassName, imageMatte ? 'object-contain' : 'object-cover')}
          />
        ) : null}
        {videoSrc ? (
          <CardVideo
            src={videoSrc}
            webmSrc={videoWebmSrc}
            poster={imageSrc}
            className={cn(mediaImageClassName, 'object-cover')}
          />
        ) : null}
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
