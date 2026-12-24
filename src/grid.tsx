import { CSSProperties } from 'react'
import { CoordinatesWithColor } from '~/processor'

type Props = {
  rows: number
  cols: number
  marks: number[][]
  memories?: [number, number, string][]
  sparks?: CoordinatesWithColor
}

function Grid(props: Props) {
  const { rows, cols, marks, memories=[], sparks={} } = props
  return (
    <div
      data-testid="grid-root"
      className="grid grid-cols-[repeat(var(--cols),1vw)] grid-rows-[repeat(var(--rows),1vw)] gap-[0.0625rem] border-[thin] border-solid border-black bg-slate-950"
      style={{ '--rows': rows, '--cols': cols } as CSSProperties}
    >
      {memories.map(([row, col, color]) => (
        <div
          style={{ gridRow: row + 1, gridColumn: col + 1, backgroundColor: color }}
          key={`memory-${row}-${col}`}
        />
      ))}
      {marks.map(([row, col]) => (
        <div
          className="bg-gray-200 text-center shadow-[0_0_0_0.0625rem_black]"
          style={{ 
            gridRow: row + 1, 
            gridColumn: col + 1,
            backgroundColor: sparks[row]?.[col]?.color
          }}
          key={`${row}-${col}`}
        />
      ))}
    </div>
  )
}

export default Grid
