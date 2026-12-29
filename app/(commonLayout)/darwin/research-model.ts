// The preview uses a peak fitted to sample observations, then a one-dimensional
// diffusion equation with first-order decay. These values are illustrative.
const positions = [0.05, 0.16, 0.27, 0.38, 0.49, 0.6, 0.71, 0.82, 0.94]
const noise = [0.03, -0.025, 0.04, -0.03, 0.02, -0.045, 0.035, -0.015, 0.02]
export const observations = positions.map((x, i) => ({
  x,
  y: 0.1 + 0.78 * Math.exp(-(((x - 0.4) / 0.17) ** 2)) + noise[i]
}))

export function clamp(value: number, min = 0, max = 1) {
  return Math.max(min, Math.min(max, value))
}

function peak(x: number, [baseline, amplitude, center, spread]: number[]) {
  return baseline + amplitude * Math.exp(-0.5 * ((x - center) / spread) ** 2)
}

function solve(matrix: number[][], rhs: number[]) {
  const rows = matrix.map((row, i) => [...row, rhs[i]])
  for (let column = 0; column < rows.length; column++) {
    let pivot = column
    for (let i = column + 1; i < rows.length; i++) {
      if (Math.abs(rows[i][column]) > Math.abs(rows[pivot][column])) pivot = i
    }
    ;[rows[column], rows[pivot]] = [rows[pivot], rows[column]]
    for (let i = 0; i < rows.length; i++) {
      if (i === column) continue
      const factor = rows[i][column] / rows[column][column]
      for (let j = column; j <= rows.length; j++) rows[i][j] -= factor * rows[column][j]
    }
  }
  return rows.map((row, i) => row[rows.length] / row[i])
}

// Damped least squares keeps the fit stable while a point is being dragged.
function fit(points: typeof observations) {
  const error = (params: number[]) =>
    points.reduce((sum, { x, y }) => sum + (y - peak(x, params)) ** 2, 0)
  let params = [0.1, 0.78, 0.4, 0.12]
  let damping = 0.001
  let best = error(params)
  for (let iteration = 0; iteration < 40 && damping <= 1e6; iteration++) {
    const matrix = params.map(() => [0, 0, 0, 0])
    const rhs = [0, 0, 0, 0]
    const [, amplitude, center, spread] = params
    for (const { x, y } of points) {
      const delta = (x - center) / spread
      const value = Math.exp(-0.5 * delta ** 2)
      const slope = (amplitude * value * delta) / spread
      const gradient = [1, value, slope, slope * delta]
      const residual = y - peak(x, params)
      for (let i = 0; i < 4; i++) {
        rhs[i] += gradient[i] * residual
        for (let j = 0; j < 4; j++) matrix[i][j] += gradient[i] * gradient[j]
      }
    }
    for (let i = 0; i < 4; i++) matrix[i][i] += damping * matrix[i][i] + 1e-9
    const step = solve(matrix, rhs)
    const candidate = [
      clamp(params[0] + step[0], -0.5, 1.1),
      clamp(params[1] + step[1], -1.2, 1.5),
      clamp(params[2] + step[2], -0.1, 1.1),
      clamp(Math.abs(params[3] + step[3]), 0.035, 0.6)
    ]
    const next = error(candidate)
    if (next < best) {
      params = candidate
      if (best - next < 1e-10) break
      best = next
      damping *= 0.4
    } else {
      damping *= 4
    }
  }
  return params
}

export function simulate(points: typeof observations) {
  const params = fit(points)
  const cells = 64
  const intervals = 24
  const dx = 1 / (cells - 1)
  const diffusion = 0.012
  const decay = 0.6
  const steps = Math.ceil(1 / Math.min(0.004, (0.4 * dx * dx) / diffusion))
  let row = Array.from({ length: cells }, (_, i) => Math.max(0, peak(i * dx, params)))
  let next = new Array<number>(cells)
  const field = [row.slice()]
  for (let step = 1; step <= steps; step++) {
    for (let i = 1; i < cells - 1; i++) {
      const curvature = (row[i - 1] - 2 * row[i] + row[i + 1]) / (dx * dx)
      next[i] = row[i] + (diffusion * curvature - decay * row[i]) / steps
    }
    next[0] = next[1]
    next[cells - 1] = next[cells - 2]
    ;[row, next] = [next, row]
    if (step === Math.round((field.length * steps) / intervals)) field.push(row.slice())
  }
  return field
}

// March each grid cell so a contour also closes between two time samples.
export function contours(field: number[][]) {
  const dx = 500 / (field[0].length - 1)
  const dy = 250 / (field.length - 1)
  const point = (x: number, y: number) => `${(70 + dx * x).toFixed(1)},${(40 + dy * y).toFixed(1)}`

  return Array.from({ length: 10 }, (_, index) => {
    const level = (index + 1) / 10
    const segments: string[] = []
    const crosses = (a: number, b: number) => a > level !== b > level
    const fraction = (a: number, b: number) => (level - a) / (b - a)
    for (let y = 0; y < field.length - 1; y++) {
      for (let x = 0; x < field[y].length - 1; x++) {
        const a = field[y][x]
        const b = field[y][x + 1]
        const c = field[y + 1][x + 1]
        const d = field[y + 1][x]
        const hits: string[] = []
        if (crosses(a, b)) hits.push(point(x + fraction(a, b), y))
        if (crosses(b, c)) hits.push(point(x + 1, y + fraction(b, c)))
        if (crosses(d, c)) hits.push(point(x + fraction(d, c), y + 1))
        if (crosses(a, d)) hits.push(point(x, y + fraction(a, d)))
        if (!hits.length) continue
        // At a saddle, use the cell center to choose which edges to connect.
        if (hits.length === 4 && crosses(a, (a + b + c + d) / 4)) {
          ;[hits[1], hits[3]] = [hits[3], hits[1]]
        }
        for (let i = 0; i < hits.length; i += 2) {
          segments.push(`M${hits[i]}L${hits[i + 1]}`)
        }
      }
    }
    return segments.join(' ')
  })
}
