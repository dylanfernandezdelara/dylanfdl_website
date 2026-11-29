type Tone = 'neutral' | 'builtin' | 'devmode'

const tones: Record<Tone, { fill: string; stroke: string; sub: string }> = {
  neutral: {
    fill: 'var(--bg1)',
    stroke: 'var(--fg4)',
    sub: 'var(--fg3)',
  },
  builtin: {
    fill: 'color-mix(in oklab, var(--green) 16%, var(--bg0))',
    stroke: 'var(--green)',
    sub: 'color-mix(in oklab, var(--green) 70%, var(--fg1))',
  },
  devmode: {
    fill: 'color-mix(in oklab, var(--red) 14%, var(--bg0))',
    stroke: 'var(--red)',
    sub: 'color-mix(in oklab, var(--red) 70%, var(--fg1))',
  },
}

type Node = { title: string; sub: string; tone?: Tone }

/** Laptop column, top to bottom. */
const LAPTOP = (wide: boolean): Node[] => [
  { title: 'Claude Code', sub: wide ? 'Writes and runs the tools' : 'Runs the tools' },
  { title: 'Node scripts', sub: 'Find TV, press keys' },
  { title: 'Tizen CLI', sub: wide ? 'Signs, installs the app' : 'Signs, installs app' },
  { title: 'Chrome DevTools', sub: wide ? 'Inspect, measure, record' : 'Inspect, measure' },
]

/** TV column, top to bottom. */
const TV = (wide: boolean): Node[] => [
  { title: wide ? 'REST API · 8001' : 'REST API', sub: wide ? 'TV info, opens apps' : '8001 · TV info, apps', tone: 'builtin' },
  { title: wide ? 'Remote WebSocket · 8002' : 'Remote WebSocket', sub: wide ? 'Acts like remote buttons' : '8002 · remote buttons', tone: 'builtin' },
  { title: wide ? 'Debug bridge · 26101' : 'Debug bridge', sub: wide ? 'Installs apps, opens debugger' : '26101 · install, debug', tone: 'devmode' },
  { title: 'Launcher app', sub: 'Your home screen' },
]

type Layout = {
  wide: boolean
  width: number
  height: number
  title: number
  sub: number
  boxH: number
  rows: number[]
  laptop: { frame: [number, number, number, number]; x: number; w: number; bracketX: number }
  tv: { frame: [number, number, number, number]; x: number; w: number }
  labelY: number
  legend: 'row' | 'stack'
  legendX: number[]
}

/** Drawn at the article column's width (33rem = 528px) so it renders at 1:1. */
const DESKTOP: Layout = {
  wide: true,
  width: 528,
  height: 392,
  title: 13,
  sub: 11.5,
  boxH: 56,
  rows: [52, 126, 200, 274],
  laptop: { frame: [12, 12, 216, 336], x: 40, w: 176, bracketX: 26 },
  tv: { frame: [300, 12, 216, 336], x: 312, w: 192 },
  labelY: 34,
  legend: 'row',
  legendX: [12, 211, 401],
}

const PHONE: Layout = {
  wide: false,
  width: 360,
  height: 396,
  title: 13,
  sub: 11,
  boxH: 54,
  rows: [36, 106, 176, 246],
  laptop: { frame: [6, 8, 158, 306], x: 22, w: 134, bracketX: 13 },
  tv: { frame: [194, 8, 160, 306], x: 204, w: 140 },
  labelY: 25,
  legend: 'stack',
  legendX: [12, 12, 12],
}

function Box({ x, y, w, node, layout }: { x: number; y: number; w: number; node: Node; layout: Layout }) {
  const t = tones[node.tone ?? 'neutral']
  const cx = x + w / 2
  const gap = layout.boxH / 2
  return (
    <g>
      <rect x={x} y={y} width={w} height={layout.boxH} rx={8} fill={t.fill} stroke={t.stroke} strokeWidth={1} />
      <text x={cx} y={y + gap - layout.sub * 0.75} textAnchor="middle" dominantBaseline="central" fontSize={layout.title} fontWeight={500} fill="var(--fg0)">
        {node.title}
      </text>
      <text x={cx} y={y + gap + layout.sub * 0.85} textAnchor="middle" dominantBaseline="central" fontSize={layout.sub} fill={t.sub}>
        {node.sub}
      </text>
    </g>
  )
}

function Diagram({ layout, idSuffix, className }: { layout: Layout; idSuffix: string; className: string }) {
  const { rows, boxH, laptop, tv, wide } = layout
  const marker = `tv-arch-arrow-${idSuffix}`
  const titleId = `tv-arch-title-${idSuffix}`
  const descId = `tv-arch-desc-${idSuffix}`
  const line = { stroke: 'var(--fg3)', strokeWidth: 1.25, fill: 'none', markerEnd: `url(#${marker})` }
  const mid = (i: number) => rows[i] + boxH / 2
  const lapRight = laptop.x + laptop.w
  const tvLeft = tv.x - 2
  const bx = laptop.bracketX
  const legendY = laptop.frame[1] + laptop.frame[3] + 18

  const legendItems = [
    { kind: 'swatch' as const, tone: 'builtin' as const, label: 'Built into every Samsung TV' },
    { kind: 'swatch' as const, tone: 'devmode' as const, label: 'Added by Developer Mode' },
    { kind: 'dash' as const, label: 'Via debug bridge' },
  ]
  const { legendX } = layout
  const legendYs = wide ? [legendY, legendY, legendY] : [legendY, legendY + 22, legendY + 44]

  return (
    <svg
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      width="100%"
      role="img"
      aria-labelledby={titleId}
      aria-describedby={descId}
      className={className}
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      <title id={titleId}>How Claude Code talks to the Samsung TV</title>
      <desc id={descId}>
        On the laptop, Claude Code drives Node scripts, the Tizen CLI and Chrome DevTools. The scripts use the
        TV&apos;s REST API to identify it and open apps, and its remote WebSocket to press buttons. The Tizen CLI
        uses the Developer Mode debug bridge to install the launcher app, and DevTools inspects the launcher
        through that bridge.
      </desc>
      <defs>
        <marker id={marker} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M2 1L8 5L2 9" fill="none" stroke="var(--fg3)" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        </marker>
      </defs>

      <rect x={laptop.frame[0]} y={laptop.frame[1]} width={laptop.frame[2]} height={laptop.frame[3]} rx={14} fill="none" stroke="var(--fg4)" strokeDasharray="4 4" />
      <text x={laptop.x} y={layout.labelY} fontSize={layout.title} fontWeight={500} fill="var(--fg1)">Laptop</text>
      <rect x={tv.frame[0]} y={tv.frame[1]} width={tv.frame[2]} height={tv.frame[3]} rx={14} fill="none" stroke="var(--fg4)" />
      <text x={tv.x} y={layout.labelY} fontSize={layout.title} fontWeight={500} fill="var(--fg1)">{wide ? 'Samsung TV (Tizen)' : 'Samsung TV'}</text>

      {LAPTOP(wide).map((node, i) => (
        <Box key={node.title} x={laptop.x} y={rows[i]} w={laptop.w} node={node} layout={layout} />
      ))}
      {TV(wide).map((node, i) => (
        <Box key={node.title} x={tv.x} y={rows[i]} w={tv.w} node={node} layout={layout} />
      ))}

      <path d={`M${laptop.x} ${mid(0)} L${bx} ${mid(0)} L${bx} ${mid(3)} L${laptop.x - 2} ${mid(3)}`} {...line} />
      <path d={`M${bx} ${mid(1)} L${laptop.x - 2} ${mid(1)}`} {...line} />
      <path d={`M${bx} ${mid(2)} L${laptop.x - 2} ${mid(2)}`} {...line} />

      <path d={`M${tv.x + tv.w / 2} ${rows[2] + boxH} L${tv.x + tv.w / 2} ${rows[3] - 4}`} {...line} />
      <path d={`M${lapRight} ${mid(1) - 8} L${tvLeft} ${mid(0) + 4}`} {...line} />
      <path d={`M${lapRight} ${mid(1) + 4} L${tvLeft} ${mid(1) + 2}`} {...line} />
      <path d={`M${lapRight} ${mid(2)} L${tvLeft} ${mid(2)}`} {...line} />
      <path d={`M${lapRight} ${mid(3)} L${tvLeft} ${mid(3)}`} {...line} strokeDasharray="4 3" />

      <g fontSize={layout.sub} fill="var(--fg2)">
        {legendItems.map((item, i) => {
          const x = legendX[i]
          const y = legendYs[i]
          return (
            <g key={item.label}>
              {item.kind === 'swatch' ? (
                <rect x={x} y={y} width={14} height={14} rx={3} fill={tones[item.tone].fill} stroke={tones[item.tone].stroke} />
              ) : (
                <line x1={x} y1={y + 7} x2={x + 14} y2={y + 7} stroke="var(--fg3)" strokeWidth={1.25} strokeDasharray="3 2" />
              )}
              <text x={x + 22} y={y + 7} dominantBaseline="central">{item.label}</text>
            </g>
          )
        })}
      </g>
    </svg>
  )
}

export default function TvArchitectureDiagram() {
  return (
    <>
      <Diagram layout={DESKTOP} idSuffix="wide" className="hidden sm:block" />
      <Diagram layout={PHONE} idSuffix="phone" className="block sm:hidden" />
    </>
  )
}
