import { useMemo, useState } from 'react'
import { isDemo } from '../../core/history'
import type { ExperimentResult } from '../../core/types'
import { chartData, decimal, integer, percent, PLOT_HEIGHT, PLOT_WIDTH, probabilityY, trialX } from '../stats/chartData'
import { date, modeLabel } from './labels'
import styles from './HistoryPanel.module.css'

const colors = ['#315cf5', '#953a20', '#00766b', '#7950a0', '#202c48', '#81601f']
const dashes = [undefined, '8 3', '3 3', '11 3 2 3', '2 4', '16 4']

export function OutcomeTable({ result }: { result: ExperimentResult }) {
  const { outcomes } = chartData(result, false)
  return <table className={styles.table}>
    <thead><tr><th scope="col">Исход</th><th scope="col">Броски</th><th scope="col">Доля</th><th scope="col">Δ, п. п.</th></tr></thead>
    <tbody>{outcomes.map(({ label, count, probability, deviation }) => <tr key={label}>
      <th scope="row">{label}</th><td>{integer.format(count)}</td><td>{percent.format(probability)}</td><td>{decimal.format(deviation * 100)}</td>
    </tr>)}</tbody>
  </table>
}

export function Comparison({ entries }: { entries: ExperimentResult[] }) {
  const [outcome, setOutcome] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const total = Math.max(...entries.map((entry) => entry.trials))
  const outcomes = chartData(entries[0], false).outcomes
  const theory = chartData(entries[0], false).theory
  const showGraph = entries.length > 2 || expanded
  const paths = useMemo(() => showGraph ? entries.map((entry) => chartData(entry).points.map(({ trial, values }, i, points) => {
    const x = trialX(trial, total).toFixed(2)
    const y = probabilityY(values[outcome]).toFixed(2)
    return points.length === 1 ? `M${x} ${y}h.01` : `${i === 0 ? 'M' : 'L'}${x} ${y}`
  }).join(' ')) : [], [entries, total, outcome, showGraph])

  return <section className={`${styles.comparison} reveal`} aria-labelledby="comparison-title">
    <h3 id="comparison-title">Сравнение экспериментов <span className="label muted">/ {entries.length}</span></h3>
    <p className="muted">{modeLabel[entries[0].mode]} · теория {percent.format(theory)} на исход. Δ — абсолютное отклонение.</p>
    {entries.length === 2 ? <div className={styles.pair}>{entries.map((entry) => <article key={entry.id}>
      <h4>{isDemo(entry.id) ? 'DEMO' : date.format(entry.timestamp)}</h4><p>{integer.format(entry.trials)} испытаний</p><OutcomeTable result={entry} />
    </article>)}</div> : <div className={styles.tableScroll} tabIndex={0} role="region" aria-label="Сводка выбранных экспериментов">
      <table className={styles.table}><thead><tr><th scope="col">Опыт</th><th scope="col">Испытания</th>{outcomes.map(({ label }) => <th key={label} scope="col">{label}<small>Броски / доля / Δ</small></th>)}</tr></thead>
        <tbody>{entries.map((entry, index) => <tr key={entry.id}><th scope="row">{index + 1}. {isDemo(entry.id) ? 'DEMO' : date.format(entry.timestamp)}</th><td>{integer.format(entry.trials)}</td>
          {chartData(entry, false).outcomes.map(({ label, count, probability, deviation }) => <td key={label}>{integer.format(count)} / {percent.format(probability)} / {decimal.format(deviation * 100)} п. п.</td>)}
        </tr>)}</tbody>
      </table>
    </div>}
    {entries.length === 2 && <button className={styles.button} type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? 'Скрыть общий график' : 'Показать общий график'}</button>}
    {showGraph && <div className={`${styles.overlay} reveal`}>
      <label>Исход для общего графика <select value={outcome} onChange={(event) => setOutcome(Number(event.target.value))}>{outcomes.map(({ label }, index) => <option value={index} key={label}>{label}</option>)}</select></label>
      <div className={styles.ticks}><span>100%</span><span>{percent.format(theory)} — теория</span><span>0%</span></div>
      <svg className={styles.sharedPlot} viewBox={`0 0 ${PLOT_WIDTH} ${PLOT_HEIGHT}`} preserveAspectRatio="none" role="img" aria-label={`Динамика вероятности: ${outcomes[outcome].label}. Теория: ${percent.format(theory)}`}>
        <path d={`M0 ${probabilityY(theory)}H${PLOT_WIDTH}`} stroke="var(--muted)" strokeDasharray="4 4" />
        {paths.map((path, i) => <path key={entries[i].id} d={path} stroke={colors[i % colors.length]} strokeDasharray={entries[i].trials > 1 ? dashes[Math.floor(i / colors.length + i) % dashes.length] : undefined} />)}
      </svg>
      <div className={styles.plotAxis}><span>1</span><span>Номер испытания</span><span>{integer.format(total)}</span></div>
      <ol className={styles.plotLegend}>{entries.map((entry, i) => <li key={entry.id}><svg viewBox="0 0 24 6" aria-hidden="true"><path d="M0 3H24" stroke={colors[i % colors.length]} strokeDasharray={dashes[Math.floor(i / colors.length + i) % dashes.length]} strokeWidth="2" /></svg>{i + 1}. {isDemo(entry.id) ? 'DEMO' : date.format(entry.timestamp)}</li>)}</ol>
    </div>}
  </section>
}
