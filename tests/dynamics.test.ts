import { describe, expect, it } from 'vitest'
import { chartData, probabilityY, trialX, PLOT_HEIGHT, PLOT_WIDTH } from '../src/components/stats/chartData'
import { MAX_DYNAMICS_POINTS, nearestSample, sampleTrials } from '../src/core/dynamics'
import { createTrialRun } from '../src/core/simulation'

const targets = [1, 100, 600, 601, 1000, 10000, 100000]

describe('logarithmic checkpoints', () => {
  it.each(targets)('keeps the endpoints and strictly increasing indices for %i throws', (target) => {
    const samples = sampleTrials(target)
    expect(samples).toHaveLength(Math.min(target, MAX_DYNAMICS_POINTS))
    expect(samples[0]).toBe(1)
    expect(samples.at(-1)).toBe(target)
    expect(samples.every((trial, index) => index === 0 || trial > samples[index - 1])).toBe(true)
    expect(samples.slice(0, Math.min(target, 100))).toEqual(sampleTrials(Math.min(target, 100)))
  })

  it('allocates more checkpoints near the start of a large run', () => {
    const samples = sampleTrials(100000)
    expect(samples.filter((n) => n <= 10000).length).toBeGreaterThan(350)
    expect(samples[599] - samples[598]).toBeGreaterThan(1000)
  })

  it('selects the nearest saved trial on an irregular grid', () => {
    const points = [1, 2, 10, 70].map((trial) => ({ trial }))
    expect([0, 1, 6, 7, 40, 41, 100].map((trial) => nearestSample(points, trial))).toEqual([0, 0, 1, 2, 2, 3, 3])
  })
})

describe.each(['coin', 'dice'] as const)('%s chart data', (mode) => {
  const faces = mode === 'coin' ? 2 : 6
  it.each([100, 1000, 10000, 100000])('uses exact prefix frequencies and statistics at %i throws', (target) => {
    let draws = 0
    const run = createTrialRun(mode, 'test', target, () => (draws++ % faces + .5) / faces)
    while (run.completed < target) run.step(10000)
    const result = run.result()!
    const chart = chartData(result)
    expect(draws).toBe(target)
    expect(chart.theory).toBe(1 / faces)
    expect(probabilityY(chart.theory)).toBeCloseTo(PLOT_HEIGHT * (1 - 1 / faces))
    expect(chart.outcomes).toHaveLength(faces)
    expect(chart.points.map(({ trial }) => trial)).toEqual(sampleTrials(target))
    for (const { trial, values } of chart.points) {
      expect(values).toEqual(Array.from({ length: faces }, (_, face) => Math.floor((trial + faces - 1 - face) / faces) / trial))
    }
    expect(chart.outcomes.map(({ probability }) => probability)).toEqual(chart.points.at(-1)?.values)
    expect(chart.outcomes.reduce((sum, { count }) => sum + count, 0)).toBe(target)
    expect(trialX(1, target)).toBe(0)
    expect(trialX(target, target)).toBe(PLOT_WIDTH)
  })

  it('includes an unscheduled stop without mutating the prior snapshot', () => {
    const target = 100000
    const stop = sampleTrials(target).at(-2)! + 1
    const run = createTrialRun(mode, 'partial', target, () => 0)
    run.step(stop)
    const partial = run.result()!
    expect(partial.dynamics).toHaveLength(MAX_DYNAMICS_POINTS)
    expect(partial.dynamics.at(-1)).toEqual({ trial: stop, probabilities: partial.probabilities })
    run.step(target - stop)
    expect(run.result()?.dynamics.at(-1)?.trial).toBe(target)
    expect(partial.dynamics.at(-1)?.trial).toBe(stop)
  })
})
