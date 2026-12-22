/**
 * @vitest-environment happy-dom
 */
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import CardGridCard from '@/components/card-grid/CardGridCard'
import type { GridRow } from '@/components/card-grid/model'
import type { CardGridSerializableItem } from '@/lib/buildCardGridItems'

function row(item: CardGridSerializableItem): GridRow {
  return { item, phase: 'stay' }
}

const music: CardGridSerializableItem = {
  kind: 'artifact',
  category: 'music',
  sortDate: '2023-04-01',
  title: 'Stravinsky: Le Sacre du Printemps',
  dateLabel: 'Apr 2023',
  href: 'https://youtu.be/example',
  videoSrc: '/artifacts/yale-dance-lab.mp4',
  posterSrc: '/artifacts/yale-dance-lab-poster.webp',
}

const project: CardGridSerializableItem = {
  kind: 'writing',
  category: 'projects',
  sortDate: '2025-01-01',
  slug: 'example',
  title: 'Example project',
  dateLabel: 'Jan 2025',
  href: '/projects/example',
  posterSrc: '/writing/projects/example/before-after.jpg',
  posterMatte: '#fcf8ef',
}

const videoProject: CardGridSerializableItem = {
  ...project,
  videoSrc: '/writing/projects/example/card-loop.mp4',
}

/** The original file behind a next/image URL. */
function imagePath(img: HTMLImageElement | null): string | null {
  return new URL(img?.getAttribute('src') ?? '', 'http://localhost').searchParams.get('url')
}

function mockReducedMotion(reduce: boolean) {
  vi.stubGlobal(
    'matchMedia',
    (query: string) =>
      ({
        matches: reduce && query.includes('prefers-reduced-motion: reduce'),
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  )
}

const note: CardGridSerializableItem = {
  kind: 'writing',
  category: 'notes',
  sortDate: '2025-02-01',
  slug: 'note',
  title: 'Example note',
  dateLabel: 'Feb 2025',
  href: '/notes/note',
}

describe('CardGridCard', () => {
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('shows the music poster as the still under the card video', () => {
    const { container } = render(<CardGridCard row={row(music)} />)

    const link = screen.getByRole('link', { name: /Stravinsky: Le Sacre du Printemps/ })
    expect(link.textContent).not.toContain('Apr 2023')
    expect(link.textContent).not.toContain('·')
    expect(link.getAttribute('target')).toBe('_blank')
    expect(container.querySelector('video')).not.toBeNull()
    const img = container.querySelector('img')
    expect(imagePath(img)).toBe('/artifacts/yale-dance-lab-poster.webp')
    expect(img?.className).toContain('object-cover')
  })

  it('shows a matted project image whole on its matte colour', () => {
    const { container } = render(<CardGridCard row={row(project)} />)

    const link = screen.getByRole('link', { name: /Example project/ })
    expect(link.textContent).toBe('Example project')
    const img = container.querySelector('img')
    expect(img?.className).toContain('object-contain')
    expect((img?.parentElement as HTMLElement).style.backgroundColor).not.toBe('')
  })

  it('keeps the media frame for items without an image', () => {
    const { container } = render(<CardGridCard row={row(note)} />)

    expect(screen.getByRole('link', { name: /Example note/ }).textContent).toBe('Example note')
    expect(container.querySelector('img')).toBeNull()
    expect(container.querySelector('.aspect-video')).not.toBeNull()
  })

  it('plays a muted looping video over the still image when motion is allowed', () => {
    mockReducedMotion(false)
    const { container } = render(<CardGridCard row={row(videoProject)} />)

    const video = container.querySelector('video')
    expect(video).not.toBeNull()
    expect(video?.muted).toBe(true)
    expect(video?.loop).toBe(true)
    expect(video?.hasAttribute('playsinline')).toBe(true)
    // No <source> children and no autoplay attribute: the component attaches
    // the src itself when the card first becomes visible, then plays.
    expect(container.querySelectorAll('source')).toHaveLength(0)
    expect(imagePath(container.querySelector('img'))).toBe('/writing/projects/example/before-after.jpg')
  })

  it('renders the video even under reduced motion, over the still image', () => {
    mockReducedMotion(true)
    const { container } = render(<CardGridCard row={row(videoProject)} />)

    expect(container.querySelector('video')).not.toBeNull()
    expect(imagePath(container.querySelector('img'))).toBe('/writing/projects/example/before-after.jpg')
  })

  it('starts only the priority card from the HTML', () => {
    const { container } = render(
      <>
        <CardGridCard row={row(videoProject)} priority />
        <CardGridCard row={row(music)} />
      </>,
    )

    const [first, second] = container.querySelectorAll('video')
    expect(first?.getAttribute('src')).toBe('/writing/projects/example/card-loop.mp4')
    expect(first?.autoplay).toBe(true)
    expect(second?.autoplay).toBe(false)
    expect(second?.getAttribute('preload')).toBe('none')
  })

  it('renders the looping video on music cards too', () => {
    mockReducedMotion(false)
    const { container } = render(<CardGridCard row={row(music)} />)

    const video = container.querySelector('video')
    expect(video).not.toBeNull()
    // The still underneath is the poster, so the full-size file is never fetched.
    expect(video?.hasAttribute('poster')).toBe(false)
    expect(imagePath(container.querySelector('img'))).toBe('/artifacts/yale-dance-lab-poster.webp')
  })
})
