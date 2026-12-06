import { MAX_DYNAMICS_POINTS } from './dynamics'
import { COIN_OUTCOMES, DICE_OUTCOMES, MAX_TRIALS } from './simulation'
import { summarize } from './statistics'
import type { ExperimentResult, Mode } from './types'

export const HISTORY_KEY = 'chancelab_history'
export const HISTORY_LIMIT = 100
export type HistoryStorage = Pick<Storage, 'getItem' | 'setItem'>
export const isDemo = (id: string) => id.startsWith('demo-')

export function appendExperiment(history: ExperimentResult[], result: ExperimentResult) {
  return isDemo(result.id) || history.some(({ id }) => id === result.id)
    ? history : [...history, result].slice(-HISTORY_LIMIT)
}

export function toggleComparison(ids: Set<string>, id: string, mode: Mode, entries: readonly ExperimentResult[]) {
  if (!entries.some((entry) => entry.id === id && entry.mode === mode)) return ids
  const next = new Set(ids)
  if (!next.delete(id)) next.add(id)
  return next
}

export function encodeHistory(experiments: readonly ExperimentResult[]) {
  return JSON.stringify({ version: 1, experiments: experiments.filter(({ id }) => !isDemo(id)).map((result) => {
    const { id, mode, timestamp, stoppedEarly } = result
    // Integer prefix counts are smaller than floats and let us restore exact probabilities.
    return { id, mode, timestamp, stoppedEarly, counts: Object.values(result.counts), points: result.dynamics.map(({ trial, probabilities }) => [trial, ...Object.values(probabilities).slice(0, -1).map((value) => Math.round(value * trial))]) }
  }) })
}

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid history object')
  return value as Record<string, unknown>
}

function decodeCounts<O extends string | number>(outcomes: readonly O[], values: unknown, points: unknown) {
  if (!Array.isArray(values) || values.length !== outcomes.length || values.some((v) => !Number.isSafeInteger(v) || v < 0 || v > MAX_TRIALS)) throw new Error('Invalid counts')
  const counts = Object.fromEntries(outcomes.map((key, index) => [key, values[index]])) as Record<O, number>
  const stats = summarize(outcomes, counts)
  if (!stats || stats.trials > MAX_TRIALS || !Array.isArray(points) || points.length < 1 || points.length > MAX_DYNAMICS_POINTS) throw new Error('Invalid dynamics')
  let previousTrial = 0
  let previousCounts = outcomes.map(() => 0)
  const dynamics = points.map((point) => {
    if (!Array.isArray(point) || point.length !== outcomes.length) throw new Error('Invalid point')
    const [trial, ...prefix] = point
    if (!Number.isSafeInteger(trial) || trial <= previousTrial || trial > stats.trials || prefix.some((v) => !Number.isSafeInteger(v) || v < 0 || v > trial)) throw new Error('Invalid point values')
    prefix.push(trial - prefix.reduce((sum, v) => sum + v, 0))
    if (prefix.some((v, i) => v < previousCounts[i] || v > counts[outcomes[i]])) throw new Error('Invalid prefix counts')
    previousTrial = trial
    previousCounts = prefix
    return { trial, probabilities: Object.fromEntries(outcomes.map((key, i) => [key, prefix[i] / trial])) as Record<O, number> }
  })
  if (dynamics[0].trial !== 1 || previousTrial !== stats.trials) throw new Error('Missing endpoint')
  return { ...stats, dynamics }
}

export function decodeHistory(json: string): ExperimentResult[] {
  const { version, experiments } = record(JSON.parse(json))
  if (version !== 1 || !Array.isArray(experiments) || experiments.length > HISTORY_LIMIT) throw new Error('Unsupported history')
  const ids = new Set<string>()
  return experiments.map((entry) => {
    const { id, timestamp, stoppedEarly, mode, counts, points } = record(entry)
    if (typeof id !== 'string' || !id || isDemo(id) || ids.has(id) || typeof timestamp !== 'number' || !Number.isFinite(new Date(timestamp).getTime()) || typeof stoppedEarly !== 'boolean') throw new Error('Invalid experiment')
    ids.add(id)
    const metadata = { id, timestamp, stoppedEarly }
    if (mode === 'coin') return { ...metadata, mode, ...decodeCounts(COIN_OUTCOMES, counts, points) }
    if (mode === 'dice') return { ...metadata, mode, ...decodeCounts(DICE_OUTCOMES, counts, points) }
    throw new Error('Invalid mode')
  })
}

export function loadHistory(storage: HistoryStorage) {
  const raw = storage.getItem(HISTORY_KEY)
  return raw === null ? [] : decodeHistory(raw)
}

export function saveHistory(storage: HistoryStorage, experiments: ExperimentResult[]) {
  storage.setItem(HISTORY_KEY, encodeHistory(experiments))
}
