'use client'

import { useInView, useReducedMotion } from 'motion/react'
import { type PointerEvent, useEffect, useMemo, useRef, useState } from 'react'
import styles from './darwin.module.css'
import { clamp, contours, observations, simulate } from './research-model'

const ink = '#61615c'
const line = '#a4a5a1'
const paper = '#f6f6f4'

function svgPoint(event: PointerEvent<SVGElement>) {
  const matrix = event.currentTarget.ownerSVGElement?.getScreenCTM()
  if (!matrix) return null
  return new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
}

function path(row: number[], project: (x: number, value: number) => number[]) {
  const points = row.map((value, i) =>
    project(i / (row.length - 1), value)
      .map((n) => n.toFixed(1))
      .join(',')
  )
  return `M${points.join(' L')}`
}

function Observations() {
  return (
    <svg viewBox="0 0 640 440" role="img" aria-label="Scanning a field of observations">
      <rect x="105" y="65" width="430" height="300" rx="4" fill={paper} stroke={line} />
      {Array.from({ length: 42 }, (_, i) => {
        const x = 140 + ((i * 97) % 350)
        return (
          <circle
            key={i}
            className={styles.point}
            style={{ animationDelay: `${(x - 120) * 10.5}ms` }}
            cx={x}
            cy={100 + ((i * 61) % 225)}
            r={3 + (i % 4)}
            fill={ink}
          />
        )
      })}
      <g className={styles.scan} transform="translate(520 0)">
        <rect x="-36" y="80" width="36" height="270" fill="#dad8ce" opacity=".5" />
        <path d="M0 80V350" stroke={ink} strokeWidth={1.5} />
      </g>
      <path
        d="M95 95V55H135 M505 55H545V95 M95 335V375H135 M505 375H545V335"
        fill="none"
        stroke={ink}
        strokeWidth={1.3}
      />
    </svg>
  )
}

function ModelPlot({
  points,
  curve,
  change
}: {
  points: typeof observations
  curve: number[]
  change: (index: number, y: number) => void
}) {
  function drag(event: PointerEvent<SVGGElement>, index: number) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    const point = svgPoint(event)
    if (!point) return
    change(index, (350 - point.y) / 250)
  }
  return (
    <svg viewBox="0 0 640 440" aria-label="Adjust observations with the arrow keys or drag a point">
      <path d="M70 82V350H570" fill="none" stroke={line} />
      {[0, 0.5, 1].map((y) => (
        <g key={y} transform={`translate(70 ${350 - 250 * y})`}>
          <path d="M-6 0H0" stroke={line} />
          {y > 0 && <path d="M0 0H500" stroke="#dad8ce" strokeDasharray="2 4" />}
          <text x="-12" y="4" textAnchor="end">
            {y ? y.toFixed(1) : '0'}
          </text>
        </g>
      ))}
      <text x="70" y="70">
        concentration c
      </text>
      <text x="570" y="372" textAnchor="end">
        position x
      </text>
      <path
        d={path(curve, (x, v) => [70 + 500 * x, 350 - 250 * v])}
        className={styles.curve}
        pathLength={1}
        stroke={ink}
        strokeWidth={1.7}
        fill="none"
      />
      {points.map(({ x, y }, i) => (
        <g
          key={x}
          transform={`translate(${70 + 500 * x} ${(350 - 250 * y).toFixed(1)})`}
          role="slider"
          aria-label={`Observation ${i + 1}`}
          tabIndex={0}
          aria-orientation="vertical"
          aria-valuenow={+y.toFixed(2)}
          aria-valuemin={0}
          aria-valuemax={1.05}
          onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
          onPointerMove={(event) => drag(event, i)}
          onKeyDown={(event) => {
            const delta = { ArrowUp: 0.02, ArrowRight: 0.02, ArrowDown: -0.02, ArrowLeft: -0.02 }[
              event.key
            ]
            if (!delta) return
            event.preventDefault()
            change(i, y + delta)
          }}
        >
          <circle r={16} fill="transparent" />
          <circle r={4.7} fill={ink} />
        </g>
      ))}
    </svg>
  )
}

function Surface({ field }: { field: number[][] }) {
  return (
    <svg
      viewBox="0 0 640 440"
      role="img"
      aria-label="A simulated concentration field computed from the model"
    >
      <path d="M110 250 L410 190 L530 300 L230 360 Z" fill="none" stroke={line} strokeWidth={0.8} />
      {field.map((row, k) => {
        const t = k / (field.length - 1)
        const ridge = path(row, (x, v) => [
          110 + 300 * x + 120 * t,
          250 - 60 * x + 110 * t - 160 * v
        ])
        return (
          <g
            key={k}
            className={k ? styles.ridge : undefined}
            style={{ animationDelay: `${t * 2}s` }}
          >
            <path
              d={`${ridge} L${410 + 120 * t} ${190 + 110 * t} L${110 + 120 * t} ${250 + 110 * t}Z`}
              fill={paper}
            />
            <path
              d={ridge}
              fill="none"
              stroke={k % 6 ? line : ink}
              strokeWidth={k === 0 ? 1.7 : k % 6 ? 0.7 : 0.95}
            />
          </g>
        )
      })}
      <text x="376" y="356">
        x
      </text>
      <text x="487" y="242">
        time t
      </text>
    </svg>
  )
}

function Evidence({ field }: { field: number[][] }) {
  const svg = useRef<SVGSVGElement>(null)
  const visible = useInView(svg)
  const reduced = useReducedMotion()
  const [pointer, setPointer] = useState<{ x: number; t: number } | null>(null)
  const [progress, setProgress] = useState(1)
  const lines = useMemo(() => contours(field), [field])
  const profiles = useMemo(
    () => field.map((row) => path(row, (x, v) => [70 + 500 * x, 425 - 95 * v])),
    [field]
  )

  useEffect(() => {
    if (!visible || reduced || pointer) return
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const phase = (now - start) % 8000
      const t = clamp(phase < 4500 ? phase / 3000 : (7500 - phase) / 3000)
      setProgress(t * t * (3 - 2 * t))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [visible, reduced, pointer])

  const { x, t } = pointer ?? { x: 0.2 + 0.6 * progress, t: 0.12 + 0.76 * progress }
  const cx = 70 + 500 * x
  const cy = 40 + 250 * t
  const index = Math.round(t * (field.length - 1))
  const row = field[index]
  const value = row[Math.round(x * (row.length - 1))]
  const inspect = (event: PointerEvent<SVGRectElement>) => {
    const point = svgPoint(event)
    if (!point) return
    setPointer({ x: clamp((point.x - 70) / 500), t: clamp((point.y - 40) / 250) })
  }
  return (
    <svg
      ref={svg}
      viewBox="0 0 640 440"
      role="img"
      aria-label="A contour map of the field with a reading lens and profile"
    >
      <text x="62" y="44" textAnchor="end">
        t = 0
      </text>
      <text x="62" y="293" textAnchor="end">
        t = 1
      </text>
      <g stroke={line} fill="none">
        <path d="M70 40H570V290H70Z M70 425H570" />
        {lines.map((d, i) => (
          <path key={i} d={d} stroke={i % 3 === 2 ? ink : line} strokeWidth={0.8} />
        ))}
        <path d={`M70 ${cy} H570 M${cx} 40V290`} strokeDasharray="1 3" />
        <g transform={`translate(${cx} ${cy})`} stroke="#111">
          <circle r={24} />
          <circle r={2.5} fill="#111" />
          <path d="M-34 -26V-34H-26 M26 -34H34V-26 M34 26V34H26 M-26 34H-34V26" />
        </g>
        <path d={profiles[0]} strokeDasharray="3 3" />
        <path d={profiles[index]} stroke={ink} strokeWidth={1.5} />
        <circle cx={cx} cy={425 - 95 * value} r={3.2} stroke="#111" fill={paper} />
      </g>
      <rect
        x="70"
        y="40"
        width="500"
        height="250"
        fill="transparent"
        cursor="crosshair"
        onPointerMove={inspect}
        onPointerDown={inspect}
        onPointerLeave={() => setPointer(null)}
      />
    </svg>
  )
}

export function ResearchWorkflow() {
  const [points, setPoints] = useState(observations)
  const field = useMemo(() => simulate(points), [points])
  const change = (index: number, y: number) => {
    setPoints((current) =>
      current.map((point, i) => (i === index ? { ...point, y: clamp(y, 0, 1.05) } : point))
    )
  }
  return (
    <div className={styles.plots}>
      <article>
        <Observations />
        <h3>Start with observations</h3>
        <p>Identify patterns in scientific observations and define the question to investigate.</p>
      </article>
      <article>
        <ModelPlot points={points} curve={field[0]} change={change} />
        <h3>Develop a mathematical model</h3>
        <p>Turn observations into a model that describes their underlying pattern.</p>
      </article>
      <article>
        <Surface field={field} />
        <h3>Build a numerical analysis</h3>
        <p>Use the fitted model to simulate how the system changes over time.</p>
      </article>
      <article>
        <Evidence field={field} />
        <h3>Read the evidence</h3>
        <p>Compare the simulated result with the starting conditions to understand what changed.</p>
      </article>
    </div>
  )
}
