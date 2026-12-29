import type { CSSProperties } from 'react'
import styles from './darwin.module.css'

// The preview's four line studies use the same oblique projection.
function project(x: number, y: number, z: number) {
  return [240 + (x - y) * 0.92, 160 + (x + y) * 0.42 - z].map((n) => +n.toFixed(2))
}

function Plate({
  x,
  y,
  z,
  width,
  depth,
  thickness = 3
}: {
  x: number
  y: number
  z: number
  width: number
  depth: number
  thickness?: number
}) {
  const a = project(x, y, z)
  const b = project(x + width, y, z)
  const c = project(x + width, y + depth, z)
  const d = project(x, y + depth, z)
  return (
    <>
      <path
        d={`M${d} L${c} ${b} v${thickness} L${project(x + width, y + depth, z - thickness)} ${project(x, y + depth, z - thickness)} Z`}
        fill="#e7e5de"
        stroke="#a4a5a1"
      />
      <polygon points={`${a} ${b} ${c} ${d}`} fill="#f6f6f4" />
    </>
  )
}

function Model() {
  return [0, 1, 2, 3].map((layer) => {
    const z = layer * 18 - 25
    const origin = project(5 - 25 * 0.74, 10 + 12.5 * 0.74, z + 0.15)
    return (
      <g
        key={layer}
        className={styles.wafer}
        style={{ '--lift': `${-layer * 13}px` } as CSSProperties}
      >
        <Plate x={-70} y={-65} width={150} depth={150} z={z} thickness={7} />
        <path
          stroke="#a4a5a1"
          d={Array.from({ length: 8 }, (_, i) => {
            const x = -58 + i * 17
            return `M${project(x, 86, z)} L${project(x, 94, z)}`
          }).join(' ')}
        />
        {layer === 3 ? (
          <path
            transform={`matrix(.6808 .3108 -.6808 .3108 ${origin.join(' ')})`}
            strokeWidth={2.8}
            stroke="#111"
            d="M-48 -20 C-48 -45 -14 -45 -14 -22 C-14 -5 -48 0 -48 20 H-12 M0 -39 H37 L12 20 M51 20 V-39 H67 C97 -39 97 -10 67 -10 H51 M67 -10 C98 -10 98 20 67 20 H51"
          />
        ) : (
          <path
            stroke="#a4a5a1"
            strokeWidth={2.3}
            d={Array.from(
              { length: 36 },
              (_, i) => `M${project(-52 + Math.floor(i / 6) * 23, -47 + (i % 6) * 23, z + 1)}h0`
            ).join(' ')}
          />
        )}
      </g>
    )
  })
}

function Reasoning() {
  const atoms = [
    [-48, 6, 30],
    [-9, -22, 64],
    [39, -4, 40],
    [54, 45, 75],
    [8, 69, 31],
    [-38, 54, 57],
    [8, 29, 112]
  ].map(([x, y, z]) => project(x, y, z))
  const bonds = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
    [5, 0],
    [1, 6],
    [3, 6],
    [5, 6]
  ]
  return (
    <>
      <Plate x={-90} y={-20} width={180} depth={120} z={-62} />
      <path
        stroke="#dad8ce"
        d={Array.from(
          { length: 7 },
          (_, i) => `M${project(-73, 2 + i * 12, -61)} L${project(-3, 2 + i * 12, -61)}`
        ).join(' ')}
      />
      <path d={`M${project(0, -20, -60)} L${project(0, 100, -60)}`} stroke="#a4a5a1" />
      <g className={styles.float}>
        {bonds.map(([from, to], i) => (
          <path
            key={i}
            className={styles.trace}
            pathLength={1}
            d={`M${atoms[from]} L${atoms[to]}`}
            strokeWidth={2}
            stroke={i < 6 ? '#a4a5a1' : undefined}
          />
        ))}
        {atoms.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <circle r={i === 6 ? 13 : 9} fill="#f6f6f4" strokeWidth={1.2} />
            <path d="M-5 -3 Q0 -9 5 -3" stroke="#a4a5a1" />
          </g>
        ))}
      </g>
    </>
  )
}

function Code() {
  return (
    <>
      <g className={styles.float}>
        <Plate x={-112} y={8} width={94} depth={133} z={24} />
        <g
          transform={`matrix(.92 .42 -.92 .42 ${project(-112, 8, 24).join(' ')})`}
          strokeWidth={1.5}
        >
          <path d="M22 18 L12 28 L22 38 M69 18 L79 28 L69 38 M51 17 L42 39" />
          {Array.from({ length: 9 }, (_, i) => (
            <path
              key={i}
              className={styles.trace}
              pathLength={1}
              d={`M${i % 3 ? 21 : 13} ${54 + i * 7.6} h${[62, 49, 55, 34][i % 4]}`}
              stroke={i % 3 ? '#a4a5a1' : undefined}
            />
          ))}
        </g>
      </g>
      <g className={styles.float} style={{ animationDelay: '350ms' }}>
        <Plate x={12} y={-87} width={104} depth={104} z={-18} />
        {Array.from({ length: 22 }, (_, i) => {
          const points = Array.from({ length: 41 }, (_, n) => {
            const a = (i % 11) * 10.4
            const b = n * 2.6
            const [x, y] = i < 11 ? [a, b] : [b, a]
            const height = 54 * Math.exp(-((x - 52) ** 2 + (y - 52) ** 2) / 1500)
            return project(12 + x, -87 + y, height - 14)
          })
          return (
            <polyline
              key={i}
              className={styles.trace}
              pathLength={1}
              points={points.join(' ')}
              strokeWidth={(i % 11) % 5 ? 0.65 : 1.2}
              stroke={(i % 11) % 5 ? '#a4a5a1' : undefined}
            />
          )
        })}
      </g>
    </>
  )
}

function Vision() {
  return (
    <>
      <Plate x={-90} y={-40} width={175} depth={155} z={-24} />
      <g transform={`matrix(.92 .42 -.92 .42 ${project(-8, 35, -22).join(' ')})`} strokeWidth={0.7}>
        {Array.from({ length: 11 }, (_, i) => (
          <ellipse
            key={i}
            rx={16 + i * 3.3}
            ry={(16 + i * 3.3) * 0.85}
            stroke={i % 3 ? '#dad8ce' : '#a4a5a1'}
          />
        ))}
      </g>
      <g className={styles.lens}>
        <path d="M258 188 L333 264" stroke="#dad8ce" strokeWidth={13} />
        <path d="M258 188 L333 264" strokeWidth={1.2} />
        <circle cx={226} cy={151} r={64} fill="#f6f6f4" strokeWidth={1.4} />
        <circle cx={226} cy={151} r={57} stroke="#a4a5a1" />
        {Array.from({ length: 7 }, (_, i) => (
          <circle
            key={i}
            cx={226}
            cy={151}
            r={10 + i * 5.8}
            stroke={i % 2 ? '#a4a5a1' : '#6b6b66'}
            strokeWidth={0.8}
          />
        ))}
        {[
          [209, 130],
          [239, 146],
          [217, 172]
        ].map(([x, y]) => (
          <g key={x}>
            <circle cx={x} cy={y} r={5} fill="#e7e5de" />
            <circle cx={x} cy={y} r={1.5} fill="#61615c" stroke="none" />
          </g>
        ))}
      </g>
    </>
  )
}

const studies = [
  [
    Model,
    'A 27B scientific model',
    '27 billion parameters, with a focus on scientific research tasks.'
  ],
  [
    Reasoning,
    'Reason through science',
    'Connect scientific knowledge and work through multi-step STEM problems.'
  ],
  [
    Code,
    'Code for research',
    'Write code for scientific calculations, data analysis and research tasks.'
  ],
  [
    Vision,
    'Understand visual evidence',
    'Read scientific figures, plots and images alongside text to interpret patterns and relationships.'
  ]
] as const

export function ResearchStudies() {
  return (
    <div className={styles.studies}>
      {studies.map(([Figure, heading, description]) => (
        <article key={heading}>
          <svg
            aria-hidden="true"
            viewBox="-12 -12 504 344"
            fill="none"
            stroke="#61615c"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            <Figure />
          </svg>
          <h3>{heading}</h3>
          <p>{description}</p>
        </article>
      ))}
    </div>
  )
}
