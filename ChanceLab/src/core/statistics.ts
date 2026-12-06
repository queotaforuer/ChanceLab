export function summarize<O extends string | number>(outcomes: readonly O[], counts: Record<O, number>) {
  const trials = outcomes.reduce((sum, outcome) => sum + counts[outcome], 0)
  const theory = 1 / outcomes.length
  const probabilities = {} as Record<O, number>
  const theoretical = {} as Record<O, number>
  const deviations = {} as Record<O, number>

  for (const outcome of outcomes) {
    theoretical[outcome] = theory
    if (trials > 0) {
      probabilities[outcome] = counts[outcome] / trials
      deviations[outcome] = Math.abs(probabilities[outcome] - theory)
    }
  }

  // No relative frequency or deviation is defined until the first trial.
  return trials === 0 ? null : { trials, counts: { ...counts }, probabilities, theoretical, deviations }
}
