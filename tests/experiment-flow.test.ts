import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAppStore } from '../src/store/useAppStore'

const state = useAppStore.getState

beforeEach(() => {
  vi.useFakeTimers()
  useAppStore.setState(useAppStore.getInitialState(), true)
})
afterEach(async () => {
  state().stop()
  await vi.runAllTimersAsync()
  vi.useRealTimers()
})

describe('experiment controls', () => {
  it.each(['coin', 'dice'] as const)('animates each throw in the 100 preset for %s, then stops and restarts cleanly with sound', async (mode) => {
    const sound = vi.fn()
    state().setMode(mode)
    state().toggleSound()
    state().start(sound)
    expect(state().status).toBe('running')
    await vi.advanceTimersToNextTimerAsync()
    expect(state().currentResult?.trials).toBe(1)
    expect(state().lastOutcome).not.toBeNull()
    expect(sound).not.toHaveBeenCalled()
    const firstId = state().currentResult?.id
    state().stop()
    expect(state().currentResult).toMatchObject({ trials: 1, mode, stoppedEarly: true })
    state().toggleSound()
    state().start(sound)
    await vi.runAllTimersAsync()
    expect(state().status).toBe('done')
    expect(state().currentResult?.id).not.toBe(firstId)
    expect(state().currentResult).toMatchObject({ trials: 100, mode, stoppedEarly: false })
    expect(sound).toHaveBeenCalledTimes(100)
  })

  it.each([1000, 10000, 'custom'] as const)('returns one result without individual animation for %s', async (preset) => {
    state().setPreset(preset)
    state().setCustomTrials('100')
    state().start()
    await vi.advanceTimersToNextTimerAsync()
    expect(state()).toMatchObject({ status: 'done', progress: 1, lastOutcome: null, currentResult: { trials: preset === 'custom' ? 100 : preset } })
  })

  it('yields between batches, stops after a completed batch, then handles a final remainder with sound', async () => {
    state().setMode('dice')
    state().setPreset('custom')
    state().setCustomTrials('25001')
    const sound = vi.fn()
    state().start(sound)
    await vi.advanceTimersToNextTimerAsync()
    expect(state().currentResult?.trials).toBe(10000)
    expect(state().progress).toBeCloseTo(10000 / 25001)
    expect(state().lastOutcome).toBeNull()
    expect(sound).not.toHaveBeenCalled()
    state().stop()
    await vi.runAllTimersAsync()
    const stopped = state().currentResult!
    expect(stopped).toMatchObject({ trials: 10000, stoppedEarly: true })
    expect(Object.values(stopped.counts).reduce((a, b) => a + b)).toBe(10000)
    state().start(sound)
    await vi.runAllTimersAsync()
    expect(state().currentResult).toMatchObject({ trials: 25001, stoppedEarly: false })
    expect(sound).toHaveBeenCalledTimes(1)
  })

  it('handles a stop before the first throw and does not resurrect the canceled run', async () => {
    state().start()
    state().stop()
    expect(state()).toMatchObject({ status: 'stopped', progress: 0, currentResult: null })
    state().setPreset('custom')
    state().setCustomTrials('1')
    state().start()
    await vi.runAllTimersAsync()
    expect(state()).toMatchObject({ status: 'done', currentResult: { trials: 1 } })
  })

  it('runs up to 100000, rejects invalid counts and locks the running configuration', async () => {
    state().setPreset('custom')
    state().setCustomTrials('100001')
    state().start()
    expect(state().status).toBe('idle')
    state().setCustomTrials('100000')
    state().start()
    state().start()
    state().setMode('dice')
    state().setPreset(100)
    state().setCustomTrials('1')
    await vi.runAllTimersAsync()
    expect(state()).toMatchObject({ status: 'done', currentResult: { trials: 100000, mode: 'coin' }, preset: 'custom', customTrials: '100000' })
  })
})
