import { createTrialRun } from '../../core/simulation'
import type { ExperimentResult, Mode } from '../../core/types'

// Fixed examples. Shuffle the same counts with a fixed seed so the demo chart
// and its final summary describe the same sequence, without touching the store.
function example(mode: Mode, counts: number[]): ExperimentResult {
  const sequence = counts.flatMap((count, index) => Array<number>(count).fill((index + .5) / counts.length))
  let seed = 42
  for (let i = sequence.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const j = Math.floor(seed / 2 ** 32 * (i + 1))
    const value = sequence[i]
    sequence[i] = sequence[j]
    sequence[j] = value
  }
  let read = 0
  const run = createTrialRun(mode, `demo-${mode}`, sequence.length, () => sequence[read++])
  run.step(sequence.length)
  return run.result()!
}

export const demoByMode = {
  coin: example('coin', [54, 46]),
  dice: example('dice', [96, 108, 102, 90, 102, 102]),
}
