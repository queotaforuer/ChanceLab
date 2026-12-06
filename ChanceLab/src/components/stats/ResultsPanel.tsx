import { useAppStore } from '../../store/useAppStore'
import { chartData, decimal, integer, percent } from './chartData'
import { demoByMode } from './demo'
import styles from './ResultsPanel.module.css'

export function ResultsPanel() {
  const mode = useAppStore((state) => state.mode)
  const status = useAppStore((state) => state.status)
  const result = useAppStore((state) => state.currentResult)
  const demo = status === 'idle' ? demoByMode[mode] : null
  const visible = result ?? demo
  const rows = visible && chartData(visible, false).outcomes
  const theory = visible ? Object.values(visible.theoretical)[0] : (mode === 'coin' ? .5 : 1 / 6)
  const badge = demo ? 'DEMO' : status === 'stopped' ? 'Остановлен' : status === 'done' ? 'Завершён' : 'В процессе'

  return <section className={styles.results} aria-labelledby="results-title">
    <div className={styles.heading}><h3 id="results-title">Результаты</h3><span className={`label ${demo ? styles.badge : styles.statusBadge}`}>{badge}</span></div>
    {result && result.mode !== mode && <p className={styles.hint}>Предыдущий опыт · {result.mode === 'coin' ? 'Монета' : 'Кубик'}</p>}
    <div className={styles.metrics}>
      <div><span className="label muted">Испытания</span><strong>{integer.format(visible?.trials ?? 0)}</strong></div>
      <div><span className="label muted">Теория / исход</span><strong>{percent.format(theory)}</strong></div>
    </div>
    {rows ? <table>
      <caption className="visually-hidden">Абсолютные отклонения от теоретической вероятности</caption>
      <thead><tr><th scope="col">Исход</th><th scope="col">Отклонение, п. п.</th></tr></thead>
      <tbody>{rows.map(({ label, deviation }) => <tr key={label}><th scope="row">{label}</th><td>{decimal.format(deviation * 100)}</td></tr>)}</tbody>
    </table> : <p className={styles.hint}>{status === 'stopped' ? 'Остановлено до первого броска. Экспериментальная вероятность не определена.' : 'Результаты появятся после первых бросков.'}</p>}
  </section>
}
