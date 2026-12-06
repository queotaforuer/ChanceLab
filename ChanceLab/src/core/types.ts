export type Mode = 'coin' | 'dice'
export type TrialPreset = 100 | 1000 | 10000 | 'custom'
export type CoinOutcome = 'heads' | 'tails'
export type DiceOutcome = 1 | 2 | 3 | 4 | 5 | 6

export type DynamicsPoint<O extends string | number> = { trial: number; probabilities: Record<O, number> }

type Result<O extends string | number> = {
  id: string
  timestamp: number
  trials: number
  stoppedEarly: boolean
  counts: Record<O, number>
  probabilities: Record<O, number>
  theoretical: Record<O, number>
  deviations: Record<O, number>
  dynamics: DynamicsPoint<O>[]
}

export type CoinExperimentResult = Result<CoinOutcome> & { mode: 'coin' }
export type DiceExperimentResult = Result<DiceOutcome> & { mode: 'dice' }
export type ExperimentResult = CoinExperimentResult | DiceExperimentResult
