/**
 * @vitest-environment happy-dom
 */
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import useCardGridRows from '../components/card-grid/useCardGridRows'
import {
  cardAnimMs,
  cardInitialStaggerCap,
  cardStaggerMs,
} from '../components/card-grid/constants'
import type { CardGridSerializableItem } from '../lib/buildCardGridItems'

function writing(
  href: string,
  title: string,
  category: 'notes' | 'projects' = 'notes',
): CardGridSerializableItem {
  return {
    kind: 'writing',
    category,
    sortDate: '2025-01-01',
    slug: href.replace(/^\/(notes|projects)\//, ''),
    title,
    dateLabel: 'Jan 2025',
    href,
  }
}

const items = [
  writing('/notes/a', 'A'),
  writing('/notes/b', 'B'),
  writing('/projects/c', 'C', 'projects'),
]

function stubMatchMedia(initialMatches: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockImplementation((query: string) => ({
      matches: initialMatches,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  )
}

describe('useCardGridRows', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    stubMatchMedia(false)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('SSRs the first card in place and the rest entering with staggered delays', () => {
    const { result } = renderHook(() => useCardGridRows(items))

    expect(result.current.activeRows.map((row) => row.phase)).toEqual([
      'stay',
      'enter',
      'enter',
    ])
    expect(result.current.activeRows.map((row) => row.enterDelayMs)).toEqual([
      undefined,
      cardStaggerMs,
      cardStaggerMs * 2,
    ])
  })

  it('keeps the initial enter sequence without rewriting on ready', () => {
    const { result } = renderHook(() => useCardGridRows(items))

    expect(result.current.activeRows.slice(1).every((row) => row.phase === 'enter')).toBe(true)
    expect(result.current.activeRows.map((row) => row.enterDelayMs)).toEqual([
      undefined,
      cardStaggerMs,
      cardStaggerMs * 2,
    ])
  })

  it('batches enter → stay once without per-card commits', () => {
    const { result } = renderHook(() => useCardGridRows(items))
    const batchMs = Math.min(2, cardInitialStaggerCap) * cardStaggerMs + cardAnimMs

    act(() => {
      vi.advanceTimersByTime(batchMs)
    })

    expect(result.current.activeRows.every((row) => row.phase === 'stay')).toBe(true)
  })

  it('still runs the enter sequence when prefers-reduced-motion is set', () => {
    stubMatchMedia(true)
    const { result } = renderHook(() => useCardGridRows(items))

    // The grid deliberately ignores reduced motion (owner's direction):
    // rows enter with the same animation as for anyone else.
    expect(result.current.activeRows.slice(1).every((row) => row.phase === 'enter')).toBe(true)
  })

  it('merges filter changes after mount', () => {
    const { result } = renderHook(() => useCardGridRows(items))

    act(() => {
      result.current.selectFilter('notes')
    })

    expect(result.current.activeRows.map((row) => row.item.href)).toEqual([
      '/notes/a',
      '/notes/b',
    ])
    expect(result.current.exitRows).toHaveLength(1)
    expect(result.current.exitRows[0]?.item.href).toBe('/projects/c')
  })

  it('fades in every card, including the first, when a filter brings cards back', () => {
    const { result } = renderHook(() => useCardGridRows(items))

    act(() => {
      result.current.selectFilter('notes')
    })
    act(() => {
      result.current.selectFilter('all')
    })

    expect(result.current.activeRows.map((row) => row.phase)).toEqual(['enter', 'enter', 'enter'])
  })

  it('keeps an empty category filter selected', () => {
    const notesOnly = items.filter((item) => item.category === 'notes')
    const { result } = renderHook(() => useCardGridRows(notesOnly))

    act(() => {
      result.current.selectFilter('projects')
    })

    expect(result.current.filter).toBe('projects')
    expect(result.current.activeRows).toHaveLength(0)
  })
})
