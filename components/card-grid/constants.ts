import type { CardGridFilter } from '@/lib/buildCardGridItems'

export const TAB_OPTIONS: { id: CardGridFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'projects', label: 'Projects' },
  { id: 'notes', label: 'Notes' },
  { id: 'music', label: 'Music' },
]

export type TabOption = (typeof TAB_OPTIONS)[number]

/** Smooth ease-out: settles quickly without the material “ease-in” hitch at the start. */
export const smoothEase = 'cubic-bezier(0.16, 1, 0.3, 1)'
export const tabTransitionMs = 450
/* Every interaction settles within 250ms, so delay plus duration for the last card has to fit. */
export const cardStaggerMs = 8
export const cardAnimMs = 160
export const cardExitAnimMs = 160
export const cardExitStaggerMs = 8
/** Cap initial stagger so long grids finish as one composition. */
export const cardInitialStaggerCap = 12
