import { describe, expect, it, vi } from 'vitest'
import { appendExperiment, decodeHistory, encodeHistory, HISTORY_KEY, HISTORY_LIMIT, loadHistory, saveHistory } from '../src/core/history'
import { createTrialRun } from '../src/core/simulation'
import type { Mode } from '../src/core/types'
import { createAppStore } from '../src/store/useAppStore'
import { demoByMode } from '../src/components/stats/demo'

function memoryStorage() {
  const data = new Map<string, string>()
  return { getItem: vi.fn((key: string) => data.get(key) ?? null), setItem: vi.fn((key: string, value: string) => { data.set(key, value) }) }
}
function experiment(id: string, mode: Mode = 'coin', target = 20) {
  let i = 0
  const run = createTrialRun(mode, id, target, () => ((i++ % 15) + .5) / 15)
  run.step(target)
  return run.result()!
}

it('round-trips both modes and their exact sampled probabilities using schema 1', () => {
  const storage = memoryStorage()
  const entries = [experiment('coin', 'coin', 100000), { ...experiment('dice', 'dice', 100000), stoppedEarly: true }]
  saveHistory(storage, entries)
  const json = storage.getItem(HISTORY_KEY)!
  expect(JSON.parse(json).version).toBe(1)
  expect(json).not.toContain('probabilities')
  expect(json.length).toBeLessThan(30_000)
  expect(loadHistory(storage)).toEqual(entries)
  expect(createAppStore(() => storage).getState().experiments).toEqual(entries)
})

it('keeps 100 records in FIFO order and never stores DEMO', () => {
  let entries = Array.from({ length: HISTORY_LIMIT }, (_, i) => experiment(String(i)))
  expect(appendExperiment(entries, demoByMode.coin)).toBe(entries)
  entries = appendExperiment(entries, experiment('100'))
  expect(entries.map(({ id }) => id)).toEqual(Array.from({ length: 100 }, (_, i) => String(i + 1)))
  expect(decodeHistory(encodeHistory([demoByMode.coin, ...entries]))).toEqual(entries)
})

it('preserves unreadable or unsupported data until an explicitly confirmed clear', async () => {
  const storage = memoryStorage()
  const unsupported = '{"version":2,"experiments":[]}'
  storage.setItem(HISTORY_KEY, unsupported)
  const { getState } = createAppStore(() => storage)
  expect(getState().historyWarning).toMatch(/не будут перезаписаны/)
  getState().setPreset(1000)
  getState().start()
  await vi.waitFor(() => expect(getState().status).toBe('done'))
  getState().clearHistory(() => false)
  expect(storage.getItem(HISTORY_KEY)).toBe(unsupported)
  getState().clearHistory(() => true)
  expect(storage.getItem(HISTORY_KEY)).toBe(encodeHistory([]))
  expect(getState().historyWarning).toBeNull()
})

it('asks for confirmation before clearing and does not clear a selected DEMO', () => {
  const storage = memoryStorage()
  const entry = experiment('a')
  saveHistory(storage, [entry])
  const { getState } = createAppStore(() => storage)
  getState().toggleSelected(entry.id)
  getState().toggleSelected(demoByMode.coin.id)
  const confirm = vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(true)
  getState().clearHistory(confirm)
  expect(loadHistory(storage)).toEqual([entry])
  getState().clearHistory(confirm)
  expect(confirm).toHaveBeenCalledTimes(2)
  expect(loadHistory(storage)).toEqual([])
  expect(getState().selectedIds).toEqual(new Set([demoByMode.coin.id]))
})

describe('archive integration', () => {
  it('only archives completion and non-empty stops, then restores them on reopening', async () => {
    vi.useFakeTimers()
    try {
      const storage = memoryStorage()
      const { getState } = createAppStore(() => storage)
      getState().start()
      getState().stop()
      expect(loadHistory(storage)).toEqual([])
      getState().start()
      await vi.advanceTimersToNextTimerAsync()
      expect(loadHistory(storage)).toEqual([])
      getState().stop()
      getState().setPreset(1000)
      getState().start()
      await vi.runAllTimersAsync()
      expect(createAppStore(() => storage).getState().experiments).toMatchObject([{ trials: 1, stoppedEarly: true }, { trials: 1000, stoppedEarly: false }])
    } finally { vi.useRealTimers() }
  })

  it('keeps old entries in storage and in the UI when FIFO write runs out of space', async () => {
    const storage = memoryStorage()
    const entries = Array.from({ length: 100 }, (_, i) => experiment(`old-${i}`))
    saveHistory(storage, entries)
    const before = storage.getItem(HISTORY_KEY)
    storage.setItem.mockImplementation(() => { throw Object.assign(new Error(), { name: 'QuotaExceededError' }) })
    const { getState } = createAppStore(() => storage)
    getState().setPreset(1000)
    getState().start()
    await vi.waitFor(() => expect(getState().status).toBe('done'))
    expect(getState().historyWarning).toMatch(/не хватает места/)
    expect(getState().experiments).toEqual(entries)
    expect(storage.getItem(HISTORY_KEY)).toBe(before)
    expect(getState().currentResult?.trials).toBe(1000)
  })
})

it('allows two and more compatible selections, rejects mixed modes and leaves DEMO opt-in', () => {
  const storage = memoryStorage()
  saveHistory(storage, [experiment('a'), experiment('b'), experiment('c'), experiment('d', 'dice')])
  const { getState } = createAppStore(() => storage)
  expect(getState().selectedIds.size).toBe(0)
  for (const id of ['a', 'd', 'b', demoByMode.dice.id]) getState().toggleSelected(id)
  expect([...getState().selectedIds]).toEqual(['a', 'b'])
  getState().toggleSelected('c')
  expect(getState().selectedIds.size).toBe(3)
  getState().toggleSelected(demoByMode.coin.id)
  expect(getState().selectedIds.size).toBe(4)
  getState().toggleSelected('b')
  expect(getState().selectedIds.has('b')).toBe(false)
  getState().setHistoryMode('dice')
  expect(getState().selectedIds.size).toBe(0)
  getState().toggleSelected('a')
  getState().toggleSelected('d')
  expect([...getState().selectedIds]).toEqual(['d'])
})

it('persists the actual 101st run and removes only the oldest saved experiment', async () => {
  vi.useFakeTimers()
  try {
    const storage = memoryStorage()
    const initial = Array.from({ length: HISTORY_LIMIT }, (_, index) => experiment(`saved-${index}`))
    saveHistory(storage, initial)
    const store = createAppStore(() => storage)
    store.getState().toggleSelected(initial[0].id)
    store.getState().setPreset('custom')
    store.getState().setCustomTrials('1')
    store.getState().start()
    await vi.runAllTimersAsync()
    const latest = store.getState().currentResult
    expect(latest?.trials).toBe(1)
    expect(createAppStore(() => storage).getState().experiments).toEqual([...initial.slice(1), latest])
    expect(store.getState().selectedIds.size).toBe(0)
  } finally { vi.useRealTimers() }
})
