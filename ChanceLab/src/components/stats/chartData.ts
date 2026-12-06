import { COIN_OUTCOMES, DICE_OUTCOMES } from '../../core/simulation'
import type { DynamicsPoint, ExperimentResult } from '../../core/types'

export const integer = new Intl.NumberFormat('ru-RU')
export const decimal = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 })
export const percent = new Intl.NumberFormat('ru-RU', { style: 'percent', maximumFractionDigits: 2 })

function outcomeData<O extends string | number>(outcomes: readonly O[], result: {
  counts: Record<O, number>; probabilities: Record<O, number>; deviations: Record<O, number>
  theoretical: Record<O, number>; dynamics: DynamicsPoint<O>[]
}, label: (outcome: O) => string, withPoints: boolean) {
  return {
    outcomes: outcomes.map((key) => ({ label: label(key), count: result.counts[key], probability: result.probabilities[key], deviation: result.deviations[key] })),
    theory: result.theoretical[outcomes[0]],
    points: withPoints ? result.dynamics.map(({ trial, probabilities }) => ({ trial, values: outcomes.map((key) => probabilities[key]) })) : [],
  }
}

export function chartData(result: ExperimentResult, withPoints = true) {
  return result.mode === 'coin'
    ? outcomeData(COIN_OUTCOMES, result, (key) => key === 'heads' ? 'Орёл' : 'Решка', withPoints)
    : outcomeData(DICE_OUTCOMES, result, (key) => `Грань ${key}`, withPoints)
}

export const PLOT_WIDTH = 1000
export const PLOT_HEIGHT = 240
export function trialX(trial: number, total: number) {
  return total === 1 ? PLOT_WIDTH / 2 : (trial - 1) / (total - 1) * PLOT_WIDTH
}
export function probabilityY(probability: number) {
  return (1 - probability) * PLOT_HEIGHT
}
