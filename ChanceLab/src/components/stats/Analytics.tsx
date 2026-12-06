import { useId, useMemo, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { nearestSample } from '../../core/dynamics'
import type { ExperimentResult } from '../../core/types'
import { useAppStore } from '../../store/useAppStore'
import { chartData, integer, percent, PLOT_HEIGHT, PLOT_WIDTH, probabilityY, trialX } from './chartData'
import { demoByMode } from './demo'
import styles from './Analytics.module.css'

const seriesColors = ['#315cf5', '#202c48', '#00766b', '#7950a0', '#81601f', '#65738c']
const seriesDashes = [undefined, '8 3', '3 3', '11 3 2 3', '2 4', '16 4']
const ticks = [1, .75, .5, .25, 0]

type ChartData = ReturnType<typeof chartData>

function Distribution({ outcomes }: Pick<ChartData, 'outcomes'>) {
  const title = useId()
  return <section className={styles.distribution} aria-labelledby={title}>
    <h4 id={title}>Распределение исходов</h4>
    <ul className={styles.bars} aria-label="Число и доля бросков по исходам">
      {outcomes.map(({ label, count, probability }) => <li key={label}>
        <div><strong>{label}</strong><span>{integer.format(count)} · {percent.format(probability)}</span></div>
        <svg viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 4H100" className={styles.track} /><path d={`M0 4H${100 * probability}`} className={styles.fill} />
        </svg>
      </li>)}
    </ul>
  </section>
}

function ProbabilityChart({ data, total, anchor }: { data: ChartData; total: number; anchor?: string }) {
  const title = useId()
  const help = useId()
  const [selected, setSelected] = useState<number | null>(null)
  const { points, outcomes, theory } = data
  const activeIndex = selected === null ? null : Math.min(selected, points.length - 1)
  const active = activeIndex === null ? null : points[activeIndex]
  const theoryY = probabilityY(theory)
  const paths = useMemo(() => outcomes.map((_, series) => points.map((point, index) => {
    const x = trialX(point.trial, total).toFixed(2)
    const y = probabilityY(point.values[series]).toFixed(2)
    return points.length === 1 ? `M${x} ${y}h.01` : `${index === 0 ? 'M' : 'L'}${x} ${y}`
  }).join(' ')), [outcomes, points, total])

  function hover(event: PointerEvent<SVGSVGElement>) {
    const bounds = event.currentTarget.getBoundingClientRect()
    const fraction = (event.clientX - bounds.left) / bounds.width
    setSelected(nearestSample(points, 1 + fraction * (total - 1)))
  }

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const index = activeIndex ?? points.length - 1
    let next: number
    switch (event.key) {
      case 'ArrowLeft': next = Math.max(index - 1, 0); break
      case 'ArrowRight': next = Math.min(index + 1, points.length - 1); break
      case 'Home': next = 0; break
      case 'End': next = points.length - 1; break
      case 'Escape': setSelected(null); return
      default: return
    }
    event.preventDefault()
    setSelected(next)
  }

  return <section className={styles.dynamics} aria-labelledby={title} id={anchor}>
    <h4 id={title}>Динамика вероятности</h4>
    <ul className={styles.legend}>
      {outcomes.map(({ label }, index) => <li key={label}><svg viewBox="0 0 24 8" aria-hidden="true"><path d="M0 4H24" stroke={seriesColors[index]} strokeDasharray={seriesDashes[index]} /></svg>{label}</li>)}
      <li><svg viewBox="0 0 24 8" aria-hidden="true"><path d="M0 4H24" className={styles.theory} /></svg>Теория {percent.format(theory)}</li>
    </ul>
    <p id={help} className={styles.hint}>Наведите на график или используйте ← и →, чтобы увидеть значения на сохранённом испытании.</p>
    <div className={styles.chart} role="group" tabIndex={0} aria-labelledby={title} aria-describedby={help}
      onKeyDown={navigate} onFocus={() => setSelected((index) => index ?? points.length - 1)} onBlur={() => setSelected(null)}>
      <div className={styles.yAxis} aria-hidden="true">{ticks.map((tick) => <span key={tick}>{percent.format(tick)}</span>)}</div>
      <div className={styles.plot}>
        <svg viewBox={`0 0 ${PLOT_WIDTH} ${PLOT_HEIGHT}`} preserveAspectRatio="none" aria-hidden="true" onPointerMove={hover} onPointerDown={hover} onPointerLeave={() => setSelected(null)}>
          {ticks.map((tick) => <path key={tick} d={`M0 ${probabilityY(tick)}H${PLOT_WIDTH}`} className={styles.gridline} />)}
          {paths.map((path, index) => <path key={outcomes[index].label} d={path} stroke={seriesColors[index]} strokeDasharray={total > 1 ? seriesDashes[index] : undefined} className={styles.series} />)}
          <path d={`M0 ${theoryY}H${PLOT_WIDTH}`} className={styles.theory} />
          {active && <path d={`M${trialX(active.trial, total)} 0V${PLOT_HEIGHT}`} className={styles.crosshair} />}
        </svg>
        {active && <div className={`${styles.tooltip} ${trialX(active.trial, total) > PLOT_WIDTH / 2 ? styles.tooltipLeft : ''}`}>
          <strong>Испытание № {integer.format(active.trial)}</strong>
          <dl>{outcomes.map(({ label }, index) => <div key={label}><dt>{label}</dt><dd>{percent.format(active.values[index])}</dd></div>)}</dl>
        </div>}
      </div>
      <div className={styles.xAxis} aria-hidden="true">{total === 1 ? <span className={styles.singleTick}>1</span> : <><span>1</span><span>{integer.format(total)}</span></>}</div>
      <p className={styles.axisTitle}>Номер испытания</p>
    </div>
    <span className="visually-hidden" aria-live="polite">{active && `Испытание ${active.trial}. ${outcomes.map(({ label }, i) => `${label} ${percent.format(active.values[i])}`).join(', ')}`}</span>
  </section>
}

export function Analytics({ result, demo, anchor }: { result: ExperimentResult; demo: boolean; anchor?: string }) {
  const title = useId()
  const data = useMemo(() => chartData(result), [result])
  return <section className={styles.analytics} aria-labelledby={title}>
    <div className={styles.header}><h3 id={title}>Подробности эксперимента</h3>{demo && <span className={`label ${styles.demo}`}>DEMO</span>}</div>
    <div className={styles.columns}>
      <Distribution outcomes={data.outcomes} />
      <ProbabilityChart data={data} total={result.trials} anchor={anchor} />
    </div>
  </section>
}

export function ExperimentAnalytics() {
  const mode = useAppStore((state) => state.mode)
  const status = useAppStore((state) => state.status)
  const result = useAppStore((state) => state.currentResult)
  const visible = result ?? (status === 'idle' ? demoByMode[mode] : null)
  return visible && <Analytics key={visible.id} result={visible} demo={!result} anchor="probability-dynamics" />
}
