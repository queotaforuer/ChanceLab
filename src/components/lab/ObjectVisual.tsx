import type { Outcome } from '../../core/simulation'
import type { Mode } from '../../core/types'
import styles from './Lab.module.css'

function CoinVisual({ tails }: { tails: boolean }) {
  return <g transform="rotate(-22 210 120)">
    <ellipse cx="221" cy="123" rx="75" ry="90" fill="#1835a3" stroke="#112576" strokeWidth="2" />
    <path d="m224 36 18 15m-4-7 19 15m5 1 15 15m1 1 13 14m-32 97 15-12m-30 24 15-10m-31 17 16-8" stroke="#8295ff" strokeWidth="2" opacity=".7" />
    <ellipse cx="202" cy="119" rx="75" ry="90" fill="url(#coin-face)" stroke="#203eb9" strokeWidth="2" />
    <ellipse cx="202" cy="119" rx="61" ry="75" fill="none" stroke="#dddfff" strokeWidth="1.2" />
    <ellipse cx="202" cy="119" rx="54" ry="67" fill="none" stroke="#d7ddff" strokeDasharray="1 4" strokeWidth="2" />
    <path d={tails ? 'M202 83l29 36-29 36-29-36Z' : "m202 80 7 27 24 12-24 10-7 27-8-27-24-10 24-12Z"} fill="#e9eeff" />
    <ellipse cx="202" cy="119" rx="8" ry="9" fill="#315cf5" />
    <path d="M198 119h8m-4-4v8" stroke="#fff" strokeWidth="1.3" />
  </g>
}

const diePips = [
  [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]],
  [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
]

function DiceVisual({ face }: { face: number }) {
  return <g stroke="#263fa9" strokeWidth="2" strokeLinejoin="round">
    <path d="m116 75 95-45 91 50-93 49Z" fill="#c8d3ff" />
    <path d="m116 75 93 54v90l-93-56Z" fill="url(#dice-face)" />
    <path d="m302 80-93 49v90l93-55Z" fill="#2142c9" />
    <g stroke="none" fill="#315cf5">{diePips[face - 1].map(([x, y]) => <ellipse key={`${x},${y}`} cx={210 + (x - y) * 22} cy={80 + (x + y) * 11} rx="8" ry="4.8" />)}</g>
    <g stroke="none" fill="#ebefff">
      {diePips[face === 2 || face === 5 ? 5 : 1].map(([x, y]) => <ellipse key={`l${x},${y}`} cx={163 + x * 21} cy={147 + x * 12 + y * 20} rx="7" ry="9" />)}
      {diePips[face === 3 || face === 4 ? 0 : 2].map(([x, y]) => <ellipse key={`r${x},${y}`} cx={255 + x * 21} cy={147 - x * 12 + y * 20} rx="7" ry="9" />)}
    </g>
  </g>
}

export function ObjectVisual({ mode, outcome, throwIndex, animating }: {
  mode: Mode; outcome: Outcome | null; throwIndex: number; animating: boolean
}) {
  const label = outcome === null ? (mode === 'coin' ? 'Два исхода' : 'Шесть исходов')
    : `Бросок ${throwIndex} · ${typeof outcome === 'number' ? `Грань ${outcome}` : outcome === 'heads' ? 'Орёл' : 'Решка'}`
  return <div className={styles.stage}>
    <span className={`label ${styles.stageTag}`}>Объект / {mode === 'coin' ? '01' : '02'}</span>
    <svg className={styles.object} viewBox="0 0 420 255" aria-hidden="true">
      <defs>
        <linearGradient id="coin-face" x2="1" y2="1"><stop stopColor="#819bff" /><stop offset="1" stopColor="#315cf5" /></linearGradient>
        <linearGradient id="dice-face" x2="1" y2="1"><stop stopColor="#7696ff" /><stop offset="1" stopColor="#3b60e9" /></linearGradient>
        <radialGradient id="object-shadow"><stop stopColor="#223778" stopOpacity=".3" /><stop offset="1" stopColor="#223778" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx="210" cy="127" r="105" fill="none" stroke="#a1aee9" strokeDasharray="3 6" />
      <path d="M78 127h264M210 12v228" stroke="#a1aee9" strokeWidth=".8" />
      <path d="M77 127h12m-6-6v12m248-6h12m-6-6v12" stroke="#6075d1" />
      <ellipse cx="223" cy="231" rx="101" ry="16" fill="url(#object-shadow)" />
      <g key={outcome === null ? 'idle' : throwIndex} className={animating && outcome !== null ? (mode === 'coin' ? styles.coinThrow : styles.diceThrow) : undefined}>
        {mode === 'coin' ? <CoinVisual tails={outcome === 'tails'} /> : <DiceVisual face={typeof outcome === 'number' ? outcome : 1} />}
      </g>
    </svg>
    <span className={`label ${styles.stageFoot}`}>{label}</span>
  </div>
}
