import { describe, expect, test } from 'bun:test'
import { contours, observations, simulate } from '@/app/(commonLayout)/darwin/research-model'

describe('Darwin research illustration', () => {
  test('diffuses the fitted sample peak over time without changing the input', () => {
    const initial = structuredClone(observations)
    const field = simulate(initial)
    expect(initial).toEqual(observations)
    expect(field).toHaveLength(25)
    expect(field.every((row) => row.length === 64)).toBe(true)
    expect(Math.max(...field[24])).toBeLessThan(Math.max(...field[0]))
    const widthAtHalfPeak = (row: number[]) => {
      const threshold = Math.max(...row) / 2
      return row.filter((value) => value > threshold).length
    }
    expect(widthAtHalfPeak(field[24])).toBeGreaterThan(widthAtHalfPeak(field[0]))
    expect(contours(field).some((path) => path.length > 0)).toBe(true)
  })

  test('the plots remain finite at the extremes of the observation sliders', () => {
    for (const value of [0, 1.05]) {
      const field = simulate(observations.map((point) => ({ ...point, y: value })))
      expect(field.flat().every((cell) => Number.isFinite(cell) && cell >= 0)).toBe(true)
      expect(contours(field).join('')).not.toMatch(/NaN|Infinity|undefined/)
    }
  })
})
