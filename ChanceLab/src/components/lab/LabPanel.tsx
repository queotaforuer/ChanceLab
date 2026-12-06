import { useLayoutEffect, useRef } from 'react'
import { ExperimentAnalytics } from '../stats/Analytics'
import { useAppStore } from '../../store/useAppStore'
import { prepareSound, playThrowSound } from '../../audio/throwSound'
import { BATCH_SIZE, resolveTrials } from '../../core/simulation'
import { ResultsPanel } from '../stats/ResultsPanel'
import { Icon } from '../ui/Icon'
import { ObjectVisual } from './ObjectVisual'
import styles from './Lab.module.css'

const modes = [{ value: 'coin', label: 'Монета' }, { value: 'dice', label: 'Кубик' }] as const
const presets = [{ value: 100, label: '100' }, { value: 1000, label: '1 000' }, { value: 10000, label: '10 000' }, { value: 'custom', label: 'Своё' }] as const

function LabControls() {
  const mode = useAppStore((state) => state.mode)
  const preset = useAppStore((state) => state.preset)
  const custom = useAppStore((state) => state.customTrials)
  const setMode = useAppStore((state) => state.setMode)
  const setPreset = useAppStore((state) => state.setPreset)
  const setCustom = useAppStore((state) => state.setCustomTrials)
  const status = useAppStore((state) => state.status)
  const progress = useAppStore((state) => state.progress)
  const completed = useAppStore((state) => state.currentResult?.trials ?? 0)
  const start = useAppStore((state) => state.start)
  const stop = useAppStore((state) => state.stop)
  const target = resolveTrials(preset, custom)
  const customInvalid = custom !== '' && target === null
  const running = status === 'running'
  const showProgress = running && target !== null && (preset === 100 || target > BATCH_SIZE)
  const startButton = useRef<HTMLButtonElement>(null)
  const stopButton = useRef<HTMLButtonElement>(null)
  const moveFocus = useRef(false)

  useLayoutEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    const button = running ? stopButton.current : startButton.current
    button?.focus({ preventScroll: true })
  }, [status, running])

  function launch() {
    moveFocus.current = document.activeElement === startButton.current
    prepareSound(useAppStore.getState().soundEnabled)
    start(playThrowSound)
  }

  function halt() {
    moveFocus.current = document.activeElement === stopButton.current
    stop()
  }

  return <div className={styles.controls}>
    <fieldset disabled={running}>
      <legend className="label muted">01 / Объект</legend>
      <div className={styles.modes}>{modes.map(({ value, label }) => <label key={value} className={styles.option}>
        <input className="visually-hidden" type="radio" name="experiment-mode" checked={mode === value} onChange={() => setMode(value)} />
        <span><Icon name={value} />{label}</span>
      </label>)}</div>
    </fieldset>
    <fieldset disabled={running}>
      <legend className="label muted">02 / Число испытаний</legend>
      <div className={styles.presets}>{presets.map(({ value, label }) => <label key={value} className={styles.option}>
        <input className="visually-hidden" type="radio" name="experiment-trials" checked={preset === value} onChange={() => setPreset(value)} />
        <span>{label}</span>
      </label>)}</div>
      {preset === 'custom' && <div className={styles.custom}>
        <label htmlFor="custom-trials" className="label">Своё число испытаний</label>
        <input id="custom-trials" type="text" inputMode="numeric" value={custom} onChange={(event) => setCustom(event.target.value)} aria-invalid={customInvalid || undefined} aria-describedby="trials-range" placeholder="Например, 250" />
        <p id="trials-range">{customInvalid ? 'Введите целое число от 1 до 100 000.' : 'От 1 до 100 000.'}</p>
      </div>}
    </fieldset>
    <p className={styles.modeHint}>{preset === 100 ? '100 испытаний · с анимацией' : 'Без анимации бросков'}</p>
    {showProgress && <div className={styles.progress}>
      <progress aria-label="Выполненные испытания" max={1} value={progress} />
      <span className="label">{completed.toLocaleString('ru-RU')} / {target.toLocaleString('ru-RU')}</span>
    </div>}
    <div className={styles.runControls}>
      <button ref={startButton} type="button" className={styles.start} disabled={running || target === null} onClick={launch}><Icon name="play" /> {status === 'done' || status === 'stopped' ? 'Запустить снова' : 'Запустить'}</button>
      <button ref={stopButton} type="button" className={styles.stop} disabled={!running} onClick={halt}>Стоп</button>
    </div>
    <p className={styles.runNote} role="status">{status === 'done' ? `Готово: выполнено ${completed.toLocaleString('ru-RU')}.` : status === 'stopped' ? `Остановлено: выполнено ${completed.toLocaleString('ru-RU')}.` : running ? 'Эксперимент выполняется.' : ''}</p>
  </div>
}

export function LabPanel() {
  const mode = useAppStore((state) => state.mode)
  const lastOutcome = useAppStore((state) => state.currentResult?.mode === state.mode ? state.lastOutcome : null)
  const throwIndex = useAppStore((state) => state.currentResult?.trials ?? 0)
  const animating = useAppStore((state) => state.status === 'running' || state.status === 'done')
  return <section id="lab" className={styles.lab} aria-labelledby="lab-title">
    <div className={styles.sectionHeader}><h2 id="lab-title">Лаборатория</h2><span className="label muted">Монета / Кубик</span></div>
    <div className={styles.grid}>
      <LabControls />
      <ObjectVisual mode={mode} outcome={lastOutcome} throwIndex={throwIndex} animating={animating} />
      <ResultsPanel />
    </div>
    <ExperimentAnalytics />
  </section>
}
