import CardGridCard from '@/components/card-grid/CardGridCard'
import { itemKey, type GridRow } from '@/components/card-grid/model'

type Props = {
  rows: GridRow[]
}

/** Card grid: one column on phones, two from 640px; whitespace separates cards. */
export default function CardGridColumns({ rows }: Props) {
  return (
    <ul className="grid grid-cols-1 gap-x-6 gap-y-10 min-[640px]:grid-cols-2 min-[640px]:gap-y-12">
      {rows.map((row, index) => (
        <CardGridCard key={itemKey(row.item)} row={row} priority={index === 0} />
      ))}
    </ul>
  )
}
