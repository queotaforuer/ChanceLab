import { beforeEach, describe, expect, it } from 'vitest'
import { createAppStore, useAppStore } from '../src/store/useAppStore'
import { demoByMode } from '../src/components/stats/demo'

beforeEach(() => useAppStore.setState(useAppStore.getInitialState(), true))

describe('laboratory settings', () => {
  it('starts on the coin preset with sound on, no result and empty history', () => {
    expect(useAppStore.getState()).toMatchObject({ mode: 'coin', preset: 100, soundEnabled: true, status: 'idle', currentResult: null, experiments: [] })
  })

  it('changes object and trial settings independently, without creating results', () => {
    useAppStore.getState().setMode('dice')
    useAppStore.getState().setPreset('custom')
    useAppStore.getState().setCustomTrials('250')
    useAppStore.getState().setPreset(10000)
    useAppStore.getState().setPreset('custom')
    expect(useAppStore.getState()).toMatchObject({ mode: 'dice', preset: 'custom', customTrials: '250', currentResult: null, experiments: [] })
  })

  it('persists the sound preference in both directions', () => {
    const values = new Map<string, string>()
    const storage = () => ({
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => { values.set(key, value) },
    })
    const initial = createAppStore(storage)
    initial.getState().toggleSound()
    const reopened = createAppStore(storage)
    expect(reopened.getState().soundEnabled).toBe(false)
    reopened.getState().toggleSound()
    expect(createAppStore(storage).getState().soundEnabled).toBe(true)
  })

  it.each(['coin', 'dice'] as const)('uses consistent fixed demo totals for %s', (mode) => {
    const demo = demoByMode[mode]
    expect(Object.values(demo.counts).reduce((sum, count) => sum + count, 0)).toBe(demo.trials)
    expect(Object.values(demo.probabilities).reduce((sum, share) => sum + share, 0)).toBeCloseTo(1)
    expect(demo.dynamics.at(-1)).toEqual({ trial: demo.trials, probabilities: demo.probabilities })
  })
})
