import type { Mode } from '../core/types'

let context: AudioContext | undefined
let master: GainNode | undefined

// Call from a user gesture: browsers can require it to unlock audio.
export function prepareSound(enabled: boolean) {
  try {
    if (enabled && !context && typeof AudioContext !== 'undefined') {
      context = new AudioContext()
      master = context.createGain()
      master.connect(context.destination)
    }
    if (!context || !master) return
    master.gain.setValueAtTime(enabled ? 0.55 : 0, context.currentTime)
    if (enabled && context.state === 'suspended') void context.resume().catch(() => {})
  } catch {
    // Audio is optional; it must not interrupt an experiment.
  }
}

export function playThrowSound(mode: Mode) {
  if (!context || !master || context.state !== 'running') return
  const audio = context
  const output = master
  const notes = mode === 'coin' ? [1650, 2460] : [245, 145]
  try {
    notes.forEach((frequency, index) => {
      const start = audio.currentTime + index * .014
      const end = start + (mode === 'coin' ? .065 : .042)
      const oscillator = audio.createOscillator()
      const envelope = audio.createGain()
      oscillator.type = mode === 'coin' ? 'sine' : 'triangle'
      oscillator.frequency.setValueAtTime(frequency, start)
      oscillator.frequency.exponentialRampToValueAtTime(frequency * .58, end)
      envelope.gain.setValueAtTime(.0001, start)
      envelope.gain.exponentialRampToValueAtTime(index === 0 ? .075 : .04, start + .004)
      envelope.gain.exponentialRampToValueAtTime(.0001, end)
      oscillator.connect(envelope).connect(output)
      oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect() }
      oscillator.start(start)
      oscillator.stop(end)
    })
  } catch {
    // Unsupported audio configurations fall back to silence.
  }
}
