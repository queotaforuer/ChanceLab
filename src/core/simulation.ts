import { sampleTrials } from './dynamics'
import { summarize } from './statistics'
import type { CoinOutcome, DiceOutcome, DynamicsPoint, ExperimentResult, Mode, TrialPreset } from './types'

export const COIN_OUTCOMES = ['heads', 'tails'] as const
export const DICE_OUTCOMES = [1, 2, 3, 4, 5, 6] as const
export const BATCH_SIZE = 10_000
export const MAX_TRIALS = 100_000
export type Outcome = CoinOutcome | DiceOutcome

export function resolveTrials(preset: TrialPreset, custom: string) {
  if (preset !== 'custom') return preset
  if (!/^\d+$/.test(custom)) return null
  const trials = Number(custom)
  return trials >= 1 && trials <= MAX_TRIALS ? trials : null
}

function createCounter<O extends Outcome>(outcomes: readonly O[], counts: Record<O, number>, random: () => number, target: number) {
  const checkpoints = sampleTrials(target)
  const points: DynamicsPoint<O>[] = []
  let trial = 0

  return {
    roll() {
      const outcome = outcomes[Math.floor(random() * outcomes.length)]
      counts[outcome] += 1
      if (++trial === checkpoints[points.length]) {
        const probabilities = {} as Record<O, number>
        for (const key of outcomes) probabilities[key] = counts[key] / trial
        points.push({ trial, probabilities })
      }
      return outcome
    },
    stats() {
      const summary = summarize(outcomes, counts)
      if (!summary) return null
      const dynamics = points.slice()
      if (dynamics.at(-1)?.trial !== trial) dynamics.push({ trial, probabilities: summary.probabilities })
      return { ...summary, dynamics }
    },
  }
}

export function createTrialRun(mode: Mode, id: string, target: number, random = Math.random) {
  const coin = mode === 'coin' ? createCounter(COIN_OUTCOMES, { heads: 0, tails: 0 }, random, target) : null
  const dice = mode === 'dice' ? createCounter(DICE_OUTCOMES, { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 }, random, target) : null
  const counter = coin ?? dice!
  const metadata = { id, timestamp: Date.now() }
  let completed = 0
  let lastOutcome: Outcome | null = null
  return {
    get completed() { return completed },
    get lastOutcome() { return lastOutcome },
    step(size: number) {
      const batch = Math.min(size, target - completed)
      for (let i = 0; i < batch; i++) lastOutcome = counter.roll()
      completed += batch
    },
    result(): ExperimentResult | null {
      if (coin) {
        const stats = coin.stats()
        return stats && { ...metadata, ...stats, mode: 'coin', stoppedEarly: false }
      }
      const stats = dice!.stats()
      return stats && { ...metadata, ...stats, mode: 'dice', stoppedEarly: false }
    },
  }
}

export function waitForTurn(delay: number, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    if (signal.aborted) { resolve(); return }
    const timer = setTimeout(finish, delay)
    signal.addEventListener('abort', finish, { once: true })
    function finish() {
      clearTimeout(timer)
      signal.removeEventListener('abort', finish)
      resolve()
    }
  })
}

export async function executeTrials({ run, target, animated, signal, onStep }: {
  run: ReturnType<typeof createTrialRun>
  target: number
  animated: boolean
  signal: AbortSignal
  onStep: () => void
}) {
  const delay = animated ? 95 : target > BATCH_SIZE ? 32 : 0
  const size = animated ? 1 : BATCH_SIZE
  while (run.completed < target && !signal.aborted) {
    // Yield to the task queue, so input and paint are not starved between batches.
    await waitForTurn(delay, signal)
    if (signal.aborted) break
    run.step(Math.min(size, target - run.completed))
    onStep()
  }
}
