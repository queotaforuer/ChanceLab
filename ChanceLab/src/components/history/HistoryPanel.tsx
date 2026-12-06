import { useMemo, useState } from 'react'
import { useAppStore } from '../../store/useAppStore'
import type { Mode } from '../../core/types'
import { isDemo } from '../../core/history'
import { Analytics } from '../stats/Analytics'
import { chartData, integer, percent } from '../stats/chartData'
import { demoByMode } from '../stats/demo'
import { Icon } from '../ui/Icon'
import { Comparison, OutcomeTable } from './Comparison'
import { date, modeLabel } from './labels'
import styles from './HistoryPanel.module.css'

function HistoryContent() {
  const experiments = useAppStore((state) => state.experiments)
  const mode = useAppStore((state) => state.historyMode)
  const setMode = useAppStore((state) => state.setHistoryMode)
  const selectedIds = useAppStore((state) => state.selectedIds)
  const toggle = useAppStore((state) => state.toggleSelected)
  const clear = useAppStore((state) => state.clearHistory)
  const warning = useAppStore((state) => state.historyWarning)
  const [viewId, setViewId] = useState<string | null>(null)
  const records = useMemo(() => experiments.filter((entry) => entry.mode === mode).reverse(), [experiments, mode])
  const entries = useMemo(() => [...records, demoByMode[mode]], [records, mode])
  const selected = useMemo(() => entries.filter(({ id }) => selectedIds.has(id)), [entries, selectedIds])
  const viewed = entries.find(({ id }) => id === viewId)
  return <div className={styles.empty}>
    <div className={styles.toolbar}>
      <label>Режим <select value={mode} onChange={(event) => { setMode(event.target.value as Mode); setViewId(null) }}><option value="coin">Монета</option><option value="dice">Кубик</option></select></label>
      {(experiments.length > 0 || warning) && <button className={styles.button} type="button" onClick={() => clear(() => window.confirm('Удалить все пользовательские эксперименты? Это действие нельзя отменить.'))}>Очистить историю</button>}
    </div>
    <p className="muted">Выберите не менее двух опытов одного режима для сравнения. DEMO — отдельный пример.</p>
    {records.length === 0 && <p><strong>В этом режиме пока нет сохранённых экспериментов.</strong></p>}
    <ul className={styles.records} aria-label="Записи и демонстрационный пример">{entries.map((entry) => {
      const demo = isDemo(entry.id)
      const { outcomes } = chartData(entry, false)
      const best = outcomes.reduce((a, b) => b.count > a.count ? b : a)
      const name = demo ? `DEMO · ${modeLabel[mode]}` : `${modeLabel[mode]} · ${date.format(entry.timestamp)}`
      return <li key={entry.id}>
        <div><strong>{name}</strong><p>{integer.format(entry.trials)} испытаний · {best.label}: {percent.format(best.probability)}{entry.stoppedEarly && ' · остановлен'}</p></div>
        <div className={styles.actions}>
          <label><input type="checkbox" checked={selectedIds.has(entry.id)} onChange={() => toggle(entry.id)} aria-label={`Сравнить: ${name}`} /> Сравнить</label>
          <button type="button" className={styles.button} aria-label={`${viewId === entry.id ? 'Скрыть' : 'Смотреть'}: ${name}`} aria-expanded={viewId === entry.id} onClick={() => setViewId(viewId === entry.id ? null : entry.id)}>{viewId === entry.id ? 'Скрыть' : 'Смотреть'}</button>
        </div>
      </li>
    })}</ul>
    {viewed && <section key={viewed.id} className={`${styles.viewed} reveal`} aria-label="Выбранный эксперимент">
      <h3>{isDemo(viewed.id) ? 'DEMO' : date.format(viewed.timestamp)} · {modeLabel[viewed.mode]}</h3>
      <div className={styles.tableScroll}><OutcomeTable result={viewed} /></div>
      <Analytics result={viewed} demo={isDemo(viewed.id)} />
    </section>}
    {selected.length >= 2 && <Comparison key={mode} entries={selected} />}
  </div>
}

export function HistoryPanel() {
  const count = useAppStore((state) => state.experiments.length)
  const warning = useAppStore((state) => state.historyWarning)
  const [open, setOpen] = useState(false)
  return <>
    {warning && <p role="alert" className={styles.warning}>{warning}</p>}
    <details id="history" className={styles.history} onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary><Icon name="history" /><h2>История экспериментов</h2><span className={`label ${styles.count}`}>Записей: {count}</span><span className={styles.chevron}><Icon name="down" /></span></summary>
      {open && <div className="reveal"><HistoryContent /></div>}
    </details>
  </>
}
