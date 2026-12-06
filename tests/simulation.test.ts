import { describe, expect, it } from 'vitest'
import { createTrialRun, resolveTrials } from '../src/core/simulation'

const sequence = (...numbers: number[]) => {
  let index = 0
  return () => numbers[index++ % numbers.length]
}

describe('trial validation', () => {
  it.each(['', '0', '-1', '100001', '1.5', '1e3', ' 10'])('rejects custom input %j', (text) => {
    expect(resolveTrials('custom', text)).toBeNull()
  })
  it.each([1, 100, 10000, 100000])('accepts custom %d', (count) => {
    expect(resolveTrials('custom', String(count))).toBe(count)
  })
})

describe('exact results from deterministic random samples', () => {
  it('maps the two coin intervals and computes absolute deviations', () => {
    const run = createTrialRun('coin', 'coin-test', 6, sequence(0, .4999, .5, .99999, .1))
    expect(run.result()).toBeNull()
    run.step(5)
    const result = run.result()
    expect(result?.mode).toBe('coin')
    if (result?.mode !== 'coin') throw new Error('Expected coin result')
    expect(result.trials).toBe(5)
    expect(result.counts).toEqual({ heads: 3, tails: 2 })
    expect(result.probabilities).toEqual({ heads: .6, tails: .4 })
    expect(result.theoretical).toEqual({ heads: .5, tails: .5 })
    expect(result.deviations.heads * 100).toBeCloseTo(10)
    expect(result.deviations.tails * 100).toBeCloseTo(10)
    run.step(1)
    expect(result.counts.heads).toBe(3)
  })

  it('maps all six equal dice intervals, including the lower boundaries', () => {
    const run = createTrialRun('dice', 'dice-test', 7, sequence(0, 1/6, 2/6, 3/6, 4/6, 5/6, .99999))
    run.step(7)
    const result = run.result()
    if (result?.mode !== 'dice') throw new Error('Expected dice result')
    expect(result.counts).toEqual({ 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 2 })
    expect(result.probabilities[6]).toBe(2/7)
    expect(result.theoretical[6]).toBe(1/6)
    expect(result.deviations[6]).toBeCloseTo(5/42)
    expect(Object.values(result.probabilities).reduce((a, b) => a + b)).toBeCloseTo(1)
  })

  it('represents unseen outcomes as zeros, not missing values', () => {
    const run = createTrialRun('dice', 'single', 1, () => 0)
    run.step(1)
    expect(run.result()).toMatchObject({ trials: 1, counts: { 1: 1, 6: 0 }, probabilities: { 1: 1, 6: 0 }, deviations: { 6: 1/6 } })
  })
})
