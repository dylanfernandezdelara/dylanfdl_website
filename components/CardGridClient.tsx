'use client'

import type { ReactNode } from 'react'

import CardGridColumns from '@/components/card-grid/CardGridColumns'
import CardGridTabs from '@/components/card-grid/CardGridTabs'
import useCardGridRows from '@/components/card-grid/useCardGridRows'
import type { CardGridSerializableItem } from '@/lib/buildCardGridItems'

type Props = {
  items: CardGridSerializableItem[]
  children?: ReactNode
}

export default function CardGridClient({ items, children }: Props) {
  const { activeRows, filter, selectFilter } = useCardGridRows(items)

  return (
    <div className="mt-8">
      <CardGridTabs filter={filter} onSelect={selectFilter} />

      <div role="tabpanel" id="tabpanel-work" aria-labelledby={`tab-${filter}`}>
        {/* Exiting cards are not drawn: in a reflowing grid they would hold the old slots. */}
        <CardGridColumns rows={activeRows} />
        {children}
      </div>
    </div>
  )
}
