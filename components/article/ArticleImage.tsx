import Image from 'next/image'

import { ARTICLE_MEDIA_SIZES } from '@/lib/articleMedia'
import { cn } from '@/lib/utils'

type ArticleImageProps = {
  src: string
  alt: string
  width?: number
  height?: number
  priority?: boolean
  className?: string
  /** Version shown in dark mode, for images with a light background baked in. */
  darkSrc?: string
}

export default function ArticleImage({
  src,
  alt,
  width = 1600,
  height = 900,
  priority = false,
  className,
  darkSrc,
}: ArticleImageProps) {
  const image = (imageSrc: string, variant?: 'light' | 'dark') => (
    <Image
      src={imageSrc}
      alt={variant === 'dark' ? '' : alt}
      aria-hidden={variant === 'dark' ? true : undefined}
      width={width}
      height={height}
      priority={priority}
      fetchPriority={priority ? 'high' : undefined}
      className={cn('article-image', variant && `article-image--${variant}`, className)}
      sizes={ARTICLE_MEDIA_SIZES}
    />
  )

  if (!darkSrc) {
    return image(src)
  }

  // Both are in the markup and CSS shows the one that matches the theme, so the
  // swap follows the theme toggle and the system setting with no flash.
  return (
    <>
      {image(src, 'light')}
      {image(darkSrc, 'dark')}
    </>
  )
}
