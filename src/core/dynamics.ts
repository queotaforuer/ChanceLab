export const MAX_DYNAMICS_POINTS = 600

export function sampleTrials(target: number) {
  if (target <= MAX_DYNAMICS_POINTS) return Array.from({ length: target }, (_, i) => i + 1)

  // Keep the early fluctuations in full. Space the remaining checkpoints
  // geometrically, reserving the last slot for the exact end (or stop) point.
  const dense = 100
  const remaining = MAX_DYNAMICS_POINTS - dense
  const trials = Array.from({ length: dense }, (_, i) => i + 1)
  for (let i = 1; i <= remaining; i++) {
    const geometric = Math.round(dense * (target / dense) ** (i / remaining))
    trials.push(Math.min(target - (remaining - i), Math.max(trials.at(-1)! + 1, geometric)))
  }
  return trials
}

export function nearestSample(points: readonly { trial: number }[], trial: number) {
  if (points.length === 0) return -1
  let low = 0
  let high = points.length - 1
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (points[middle].trial < trial) low = middle + 1
    else high = middle
  }
  return low > 0 && trial - points[low - 1].trial <= points[low].trial - trial ? low - 1 : low
}
