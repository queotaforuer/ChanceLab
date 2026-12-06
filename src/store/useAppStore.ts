import { create } from 'zustand'
import { appendExperiment, loadHistory, saveHistory, toggleComparison } from '../core/history'
import type { HistoryStorage } from '../core/history'
import { demoByMode } from '../components/stats/demo'
import { createTrialRun, executeTrials, resolveTrials } from '../core/simulation'
import type { Outcome } from '../core/simulation'
import type { ExperimentResult, Mode, TrialPreset } from '../core/types'

interface AppState {
  mode: Mode
  preset: TrialPreset
  customTrials: string
  soundEnabled: boolean
  status: 'idle' | 'running' | 'stopped' | 'done'
  currentResult: ExperimentResult | null
  progress: number
  lastOutcome: Outcome | null
  experiments: ExperimentResult[]
  selectedIds: Set<string>
  historyMode: Mode
  historyWarning: string | null
  setHistoryMode: (mode: Mode) => void
  toggleSelected: (id: string) => void
  clearHistory: (confirm: () => boolean) => void
  setMode: (mode: Mode) => void
  setPreset: (preset: TrialPreset) => void
  setCustomTrials: (value: string) => void
  toggleSound: () => void
  start: (playSound?: (mode: Mode) => void) => void
  stop: () => void
}

export function createAppStore(storage: () => HistoryStorage = () => window.localStorage) {
  const soundKey = 'chancelab_sound'
  return create<AppState>()((set, get) => {
    let active: AbortController | null = null
    let sequence = 0
    let experiments: ExperimentResult[] = []
    let historyWarning: string | null = null
    let readFailed = false
    let soundEnabled = true
    try { soundEnabled = storage().getItem(soundKey) !== 'off' } catch {
      // Sound settings still work for this session if storage is unavailable.
    }
    try { experiments = loadHistory(storage()) } catch {
      readFailed = true
      historyWarning = 'Не удалось прочитать локальную историю. Существующие данные не будут перезаписаны.'
    }

    function commitHistory(next: ExperimentResult[]) {
      try {
        saveHistory(storage(), next)
      } catch (error) {
        const quota = (error as { name?: string } | null)?.name === 'QuotaExceededError'
        set({ historyWarning: quota ? 'В хранилище не хватает места. Прежняя история не изменена.' : 'Не удалось записать локальную историю. Прежние записи не изменены.' })
        return false
      }
      const selectedIds = new Set([...get().selectedIds].filter((id) => id === demoByMode[get().historyMode].id || next.some((entry) => entry.id === id)))
      set({ experiments: next, selectedIds, historyWarning: null })
      return true
    }

    function archive(result: ExperimentResult | null) {
      if (!result || readFailed) return
      const history = get().experiments
      const next = appendExperiment(history, result)
      if (next !== history) commitHistory(next)
    }

    return {
      mode: 'coin', preset: 100, customTrials: '', soundEnabled,
      status: 'idle', currentResult: null, progress: 0, lastOutcome: null,
      experiments, selectedIds: new Set(), historyMode: 'coin', historyWarning,
      setHistoryMode: (historyMode) => {
        if (get().historyMode !== historyMode) set({ historyMode, selectedIds: new Set() })
      },
      toggleSelected: (id) => {
        const { historyMode, selectedIds, experiments } = get()
        set({ selectedIds: toggleComparison(selectedIds, id, historyMode, [...experiments, demoByMode[historyMode]]) })
      },
      clearHistory: (confirm) => {
        if (confirm() && commitHistory([])) readFailed = false
      },
      setMode: (mode) => {
        const state = get()
        if (state.status !== 'running' && mode !== state.mode) {
          set({ mode, ...(state.currentResult ? {} : { status: 'idle' as const }) })
        }
      },
      setPreset: (preset) => { if (get().status !== 'running') set({ preset }) },
      setCustomTrials: (customTrials) => { if (get().status !== 'running') set({ customTrials }) },
      toggleSound: () => {
        const enabled = !get().soundEnabled
        set({ soundEnabled: enabled })
        try { storage().setItem(soundKey, enabled ? 'on' : 'off') } catch {
          // The current session keeps the user's choice.
        }
      },
      start: (playSound) => {
        const { mode, preset, customTrials, status } = get()
        const target = resolveTrials(preset, customTrials)
        if (status === 'running' || target === null) return
        const animated = preset === 100
        const controller = new AbortController()
        const run = createTrialRun(mode, `${Date.now()}-${++sequence}`, target)
        active = controller
        set({ status: 'running', currentResult: null, progress: 0, lastOutcome: null })
        void executeTrials({ run, target, animated, signal: controller.signal, onStep: () => {
          if (active !== controller) return
          const done = run.completed === target
          if (done) active = null
          const currentResult = run.result()
          set({
            currentResult, progress: run.completed / target,
            status: done ? 'done' : 'running', lastOutcome: animated ? run.lastOutcome : null,
          })
          if (done) archive(currentResult)
          if (!controller.signal.aborted && get().soundEnabled && (animated || done)) playSound?.(mode)
        } })
      },
      stop: () => {
        if (!active) return
        active.abort()
        active = null
        const { currentResult } = get()
        const stopped = currentResult && { ...currentResult, stoppedEarly: true }
        set({ status: 'stopped', currentResult: stopped })
        archive(stopped)
      },
    }
  })
}

export const useAppStore = createAppStore()
